import {
  BoxGeometry,
  Color,
  ColorManagement,
  DepthTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NearestFilter,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import type { Object3D, Texture } from "three";
import { site } from "@/content/site";
import { CLOUD } from "@/lib/voxels/models";
import { VOXEL_CHARS, VOXEL_PALETTE, cssVarName } from "@/lib/voxels/palette";
import {
  HITBOXES,
  LAMP_BULB_POS,
  MUG_TOP,
  PC_STRIP_BOX,
  CLOCK_POS,
  PLANT,
  SCREEN,
  WINDOW,
  VoxelWorld,
  buildRoom,
} from "@/lib/voxels/room";
import type { HotspotId } from "@/lib/voxels/types";
import {
  PAL_N,
  emissiveFragment,
  emissiveVertex,
  postFragment,
  postVertex,
} from "./post";
import { createScreen } from "./screen";

export type RoomMode = "full" | "still";

export type RoomOptions = {
  mode: RoomMode;
  /** The stage is pinned and full-bleed (desktop hero): shifts the room right of the copy. */
  pinned: boolean;
  /** Called each frame in `full` mode: scroll progress 0..1 of the hero. */
  getProgress: () => number;
  /** Called with the damped progress whenever a frame is rendered. */
  onProgress?: (p: number) => void;
  onReady?: () => void;
  onLost?: () => void;
};

export type Room = {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  setHighlight(id: HotspotId | null): void;
  setNight(night: boolean): void;
  /** Advance the microgreens one stage (0 > 1 > 2 > 3 > 0). Returns the new stage. */
  water(): number;
  /** Hit-test client coordinates against the hotspot boxes. */
  pick(clientX: number, clientY: number): HotspotId | null;
  /** Kolkata time as HH:MM, for the clock tooltip. */
  clockLabel(): string;
  setActive(active: boolean): void;
  resize(): void;
  dispose(): void;
};

const DEG = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Cam = {
  az: number;
  el: number;
  H: number;
  tx: number;
  ty: number;
  tz: number;
  cx: number;
  cy: number;
};

function readVar(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return v || fallback;
}
function readColor(name: string, fallback = "#ff00ff") {
  const c = new Color();
  try {
    c.set(readVar(name, fallback));
  } catch {
    c.set(fallback);
  }
  return c;
}

const clockFmt = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: site.timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

export function createRoom(
  canvas: HTMLCanvasElement,
  options: RoomOptions,
): Room {
  const still = options.mode === "still";
  const wasColorManagement = ColorManagement.enabled;
  // Palette matching is done in plain sRGB values, so keep three out of the way.
  ColorManagement.enabled = false;

  const mobile = () => window.innerWidth < 640;
  const pixelSize = () => (mobile() ? 2 : 3);
  const shadows = !still && !mobile();

  /* -------------------------------------------------------------- renderer */
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    depth: false,
    stencil: false,
    powerPreference: "default",
  });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const rtOptions = { minFilter: NearestFilter, magFilter: NearestFilter };
  const sceneRT = new WebGLRenderTarget(4, 4, {
    ...rtOptions,
    depthBuffer: true,
    depthTexture: new DepthTexture(4, 4),
  });
  const maskRT = new WebGLRenderTarget(4, 4, {
    ...rtOptions,
    depthBuffer: true,
  });

  /* --------------------------------------------------------------- palette */
  const dayColours = VOXEL_CHARS.map((ch) =>
    readColor(cssVarName(VOXEL_PALETTE[ch])),
  );
  const colourOf: Record<string, Color> = {};
  VOXEL_CHARS.forEach((ch, i) => (colourOf[ch] = dayColours[i]));
  const nightShade = readColor("--night-shade", "#1f1a3d");
  const nightAmount = parseFloat(readVar("--night-amount", "0.6")) || 0.6;
  const nightColours = dayColours.map((c) =>
    c.clone().lerp(nightShade, nightAmount),
  );
  const ink = readColor("--px-ink");
  const inkNight = ink.clone().lerp(nightShade, nightAmount);
  const hi = readColor("--px-pink-deep");
  const warm = readColor("--night-warm", "#ffd79a");
  const warmMax = Math.max(warm.r, warm.g, warm.b) || 1;
  const toV3 = (c: Color) => new Vector3(c.r, c.g, c.b);
  if (dayColours.length !== PAL_N) throw new Error("palette size mismatch");

  /* ----------------------------------------------------------------- scene */
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 200);
  const CAM_DIST = 100;
  const DEPTH_RANGE = 200 - 1;
  const tracked: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(o: T): T => (
    tracked.push(o),
    o
  );

  const unit = track(new BoxGeometry(1, 1, 1));
  const voxelMat = track(new MeshLambertMaterial());

  const hemi = new HemisphereLight(0xffffff, 0xe4d6c0, 2.7);
  const sun = new DirectionalLight(0xffffff, 1.1);
  sun.position.set(22, 34, 24);
  sun.target.position.set(10, 6, 10);
  scene.add(hemi, sun, sun.target);
  if (shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera;
    sc.left = -26;
    sc.right = 26;
    sc.top = 26;
    sc.bottom = -26;
    sc.near = 1;
    sc.far = 90;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
  }
  const lampLight = new PointLight(0xffc888, 0, 0, 1.4);
  lampLight.position.set(
    LAMP_BULB_POS[0] + 0.5,
    LAMP_BULB_POS[1] - 0.5,
    LAMP_BULB_POS[2] + 1,
  );
  scene.add(lampLight);

  /** Instanced unit boxes with per-instance colour and a baked neighbour-count shade. */
  const objectCells: Record<string, number[]> = {};
  function instancedFromWorld(
    world: VoxelWorld,
    recordObjects: boolean,
  ): InstancedMesh {
    const surface = world.surface();
    const mesh = new InstancedMesh(unit, voxelMat, surface.length);
    const m = new Matrix4();
    const c = new Color();
    surface.forEach((v, i) => {
      m.makeTranslation(v.x + 0.5, v.y + 0.5, v.z + 0.5);
      mesh.setMatrixAt(i, m);
      const shade = clamp(1 - 0.012 * (v.n - 12), 0.86, 1.04);
      c.copy(colourOf[v.ch] ?? colourOf.k).multiplyScalar(shade);
      mesh.setColorAt(i, c);
      if (recordObjects && v.obj !== "room")
        (objectCells[v.obj] ??= []).push(v.x + 0.5, v.y + 0.5, v.z + 0.5);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    return mesh;
  }

  const staticMesh = instancedFromWorld(buildRoom(), true);
  staticMesh.userData.obj = "static";
  scene.add(staticMesh);

  /** Emissive (unlit, tagged) material. */
  const emissives: ShaderMaterial[] = [];
  function emissive(color: Color | null, map?: Texture) {
    const mat = new ShaderMaterial({
      vertexShader: emissiveVertex,
      fragmentShader: emissiveFragment,
      uniforms: {
        uColor: { value: (color ?? new Color(1, 1, 1)).clone() },
        uMap: { value: map ?? null },
        uUseMap: { value: map ? 1 : 0 },
      },
    });
    emissives.push(track(mat));
    return mat;
  }

  /* ---- monitor screen */
  const hex = (c: Color) =>
    `rgb(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)})`;
  const col = (ch: string) => hex(colourOf[ch]);
  const screen = createScreen({
    ink: col("k"),
    white: col("w"),
    lav: col("l"),
    lavDeep: col("L"),
    pink: col("p"),
    sky: col("s"),
    matcha: col("g"),
    butter: col("b"),
  });
  tracked.push(screen);
  const screenGeo = track(new PlaneGeometry(SCREEN.w, SCREEN.h));
  const screenMesh = new Mesh(screenGeo, emissive(null, screen.texture));
  screenMesh.position.set(SCREEN.cx, SCREEN.cy, SCREEN.cz);
  screenMesh.userData.obj = "monitor";
  scene.add(screenMesh);

  /* ---- PC light strip and lamp bulb */
  const stripMat = emissive(colourOf.g);
  const stripGeo = track(new BoxGeometry(0.5, 1, 0.3));
  const strip = new Mesh(stripGeo, stripMat);
  strip.scale.y = PC_STRIP_BOX.y1 - PC_STRIP_BOX.y0;
  strip.position.set(
    PC_STRIP_BOX.x,
    (PC_STRIP_BOX.y0 + PC_STRIP_BOX.y1) / 2,
    PC_STRIP_BOX.z + 0.15,
  );
  strip.userData.obj = "pc";
  scene.add(strip);

  const bulbMat = emissive(colourOf.b);
  const bulbGeo = track(new BoxGeometry(0.9, 0.9, 0.9));
  const bulb = new Mesh(bulbGeo, bulbMat);
  bulb.position.set(...LAMP_BULB_POS);
  bulb.userData.obj = "lamp";
  scene.add(bulb);

  /* ---- plant stages: separate small meshes, scaled about the soil for a watering pop */
  const plantGroup = new Group();
  plantGroup.userData.obj = "plant";
  const pivot = new Group();
  const pivotPos = new Vector3(
    PLANT.anchor[0] + 2.5,
    PLANT.anchor[1],
    PLANT.anchor[2] + 1.5,
  );
  pivot.position.copy(pivotPos);
  plantGroup.add(pivot);
  const stageMeshes = PLANT.stages.map((model) => {
    const w = new VoxelWorld();
    w.stamp(model, PLANT.anchor[0], PLANT.anchor[1], PLANT.anchor[2], "plant");
    const mesh = instancedFromWorld(w, false);
    mesh.position.copy(pivotPos).negate();
    pivot.add(mesh);
    return mesh;
  });
  scene.add(plantGroup);
  let plantStage = 0;
  let bounceStart = -1;
  const showStage = () =>
    stageMeshes.forEach((m, i) => (m.visible = i === plantStage));
  showStage();

  /* ---- steam above the mug */
  const STEAM = 4;
  const steam = new InstancedMesh(unit, voxelMat, STEAM);
  steam.frustumCulled = false;
  steam.userData.obj = "room";
  const steamColour = colourOf.w;
  for (let i = 0; i < STEAM; i++) steam.setColorAt(i, steamColour);
  scene.add(steam);

  /* ---- window cloud */
  const cloudMat = emissive(colourOf.w);
  const cloud = new InstancedMesh(unit, cloudMat, CLOUD.length);
  cloud.frustumCulled = false;
  cloud.userData.obj = "room";
  scene.add(cloud);

  /* ---- clock hands */
  const handGeo = (len: number) => {
    const g = new BoxGeometry(0.3, len, 0.5);
    g.translate(0, len / 2, 0);
    return track(g);
  };
  const handMat = emissive(colourOf.k);
  const hourPivot = new Group();
  const minPivot = new Group();
  hourPivot.add(new Mesh(handGeo(1.15), handMat));
  minPivot.add(new Mesh(handGeo(1.75), handMat));
  hourPivot.position.set(CLOCK_POS[0] + 0.08, CLOCK_POS[1], CLOCK_POS[2]);
  minPivot.position.set(CLOCK_POS[0] + 0.24, CLOCK_POS[1], CLOCK_POS[2]);
  const clockGroup = new Group();
  clockGroup.userData.obj = "clock";
  clockGroup.add(hourPivot, minPivot);
  scene.add(clockGroup);
  const fmt = clockFmt();
  const kolkata = () => {
    const parts = fmt.formatToParts(new Date());
    const get = (t: string) =>
      Number(parts.find((p) => p.type === t)?.value ?? 0);
    return { h: get("hour"), m: get("minute"), s: get("second") };
  };
  let clockSec = -1;
  function updateClock(force = false) {
    const { h, m, s } = kolkata();
    if (!force && s === clockSec) return;
    clockSec = s;
    const minute = m + s / 60;
    hourPivot.rotation.x = -(((h % 12) + minute / 60) / 12) * Math.PI * 2;
    minPivot.rotation.x = -(minute / 60) * Math.PI * 2;
  }

  /* ---- hit boxes (never rendered) */
  const hits = new Group();
  hits.visible = false;
  const hitMat = track(new MeshBasicMaterial({ visible: false }));
  const hitMeshes: Mesh[] = [];
  (Object.keys(HITBOXES) as HotspotId[]).forEach((id) => {
    const { min, max } = HITBOXES[id];
    const geo = track(
      new BoxGeometry(
        max[0] - min[0] + 0.5,
        max[1] - min[1] + 0.5,
        max[2] - min[2] + 0.5,
      ),
    );
    const mesh = new Mesh(geo, hitMat);
    mesh.position.set(
      (min[0] + max[0]) / 2,
      (min[1] + max[1]) / 2,
      (min[2] + max[2]) / 2,
    );
    mesh.userData.id = id;
    hits.add(mesh);
    hitMeshes.push(mesh);
  });
  scene.add(hits);

  /* ---- highlight mask: the hovered object's voxels, rendered white into maskRT */
  const maxCells = Math.max(
    1,
    ...Object.values(objectCells).map((a) => a.length / 3),
  );
  const hlMat = track(new MeshBasicMaterial({ color: 0xffffff }));
  const hlMesh = new InstancedMesh(unit, hlMat, maxCells);
  hlMesh.frustumCulled = false;
  hlMesh.visible = false;
  scene.add(hlMesh);
  const maskOverride = track(new MeshBasicMaterial({ color: 0xffffff }));
  let highlight: HotspotId | null = null;

  function setHighlight(id: HotspotId | null) {
    if (id === highlight) return;
    highlight = id;
    const cells = id ? (objectCells[id] ?? []) : [];
    const m = new Matrix4();
    for (let i = 0; i < cells.length / 3; i++) {
      m.makeTranslation(cells[i * 3], cells[i * 3 + 1], cells[i * 3 + 2]);
      hlMesh.setMatrixAt(i, m);
    }
    hlMesh.count = cells.length / 3;
    hlMesh.instanceMatrix.needsUpdate = true;
    post.uniforms.uHasMask.value = id ? 1 : 0;
    dirty = true;
    kick();
  }

  /* ----------------------------------------------------------- post pass */
  const post = new ShaderMaterial({
    vertexShader: postVertex,
    fragmentShader: postFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tScene: { value: sceneRT.texture },
      tDepth: { value: sceneRT.depthTexture },
      tMask: { value: maskRT.texture },
      uRes: { value: new Vector2(4, 4) },
      uPalDay: { value: dayColours.map(toV3) },
      uPalNight: { value: nightColours.map(toV3) },
      uInk: { value: toV3(ink) },
      uInkNight: { value: toV3(inkNight) },
      uHi: { value: toV3(hi) },
      uWarm: {
        value: new Vector3(
          warm.r / warmMax,
          warm.g / warmMax,
          warm.b / warmMax,
        ),
      },
      uPool: { value: new Vector3(0, 0, 0) },
      uNight: { value: 0 },
      uDissolve: { value: 1 },
      uDepthScale: { value: DEPTH_RANGE },
      uHasMask: { value: 0 },
      uSpread: { value: 0.1 },
    },
  });
  track(post);
  const postScene = new Scene();
  const postCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeo = track(new PlaneGeometry(2, 2));
  const quad = new Mesh(quadGeo, post);
  quad.frustumCulled = false;
  postScene.add(quad);

  /* ----------------------------------------------------------------- size */
  let lw = 4;
  let lh = 4;
  let px = 3;
  function resize() {
    const parent = canvas.parentElement;
    const rect = (parent ?? canvas).getBoundingClientRect();
    px = pixelSize();
    const nw = Math.max(4, Math.ceil(rect.width / px));
    const nh = Math.max(4, Math.ceil(rect.height / px));
    if (nw === lw && nh === lh && canvas.style.width) return;
    lw = nw;
    lh = nh;
    renderer.setSize(lw, lh, false);
    sceneRT.setSize(lw, lh);
    maskRT.setSize(lw, lh);
    canvas.style.width = `${lw * px}px`;
    canvas.style.height = `${lh * px}px`;
    post.uniforms.uRes.value.set(lw, lh);
    dirty = true;
    kick();
  }

  /* --------------------------------------------------------------- camera */
  const cur: Cam = {
    az: 45,
    el: 30,
    H: 34,
    tx: 10,
    ty: 8,
    tz: 10,
    cx: 0,
    cy: 0,
  };
  let snapped = false;
  const desktopOverlay = () => options.pinned && window.innerWidth >= 960;

  function keyframes(p: number): Cam {
    const asp = lw / lh;
    const cx0 = desktopOverlay() ? 0.36 : 0;
    // In the desktop overlay the room (about 28 units wide) must stay right of
    // the copy column, which ends at ~43% of the stage: W >= 31 / 0.46 keeps
    // its left edge at ~47% whatever the aspect ratio.
    const fit = Math.max(
      33,
      31 / (asp * (1 - Math.abs(cx0))),
      cx0 ? 31 / (asp * 0.46) : 0,
    );
    const k0: Cam = {
      az: 45,
      el: 30,
      H: fit,
      tx: 10,
      ty: 8,
      tz: 10,
      cx: cx0,
      cy: 0,
    };
    const k1: Cam = {
      az: 30,
      el: 22,
      H: fit * 0.55,
      tx: 9,
      ty: 10.5,
      tz: 4,
      cx: cx0 * 0.5,
      cy: 0,
    };
    const k2: Cam = {
      az: 0,
      el: 2,
      H: Math.max(4.7, 7.9 / asp),
      tx: SCREEN.cx,
      ty: SCREEN.cy,
      tz: SCREEN.cz,
      cx: 0,
      cy: 0,
    };
    const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({
      az: mix(a.az, b.az, t),
      el: mix(a.el, b.el, t),
      H: Math.exp(mix(Math.log(a.H), Math.log(b.H), t)),
      tx: mix(a.tx, b.tx, t),
      ty: mix(a.ty, b.ty, t),
      tz: mix(a.tz, b.tz, t),
      cx: mix(a.cx, b.cx, t),
      cy: mix(a.cy, b.cy, t),
    });
    if (p <= 0.2) return k0;
    if (p < 0.45) return lerpCam(k0, k1, smooth(0.2, 0.45, p));
    if (p < 0.85) return lerpCam(k1, k2, smooth(0.45, 0.85, p));
    return k2;
  }

  /* ---------------------------------------------------------------- state */
  let pTarget = 0;
  let pS = 0;
  let pointerT = new Vector2();
  const pointer = new Vector2();
  let nightTarget = 0;
  let night = 0;
  let reveal = still ? 0 : 1;
  let dirty = true;
  let lastActivity = 0;
  let lastRender = 0;
  let last = 0;
  let lastReal = 0;
  let raf = 0;
  let active = !still;
  let destroyed = false;
  let readyFired = false;
  let animT = 0;

  const tmpV = new Vector3();
  const tmpM = new Matrix4();
  const tmpQ = new Quaternion();
  const tmpS = new Vector3();
  const tmpP = new Vector3();
  const dir = new Vector3();

  function applyCamera(t: number) {
    const sway = still
      ? 0
      : Math.sin(t * 0.45) * 1.4 * (1 - smooth(0, 0.25, pS));
    const parFactor = mobile() || still ? 0 : 1 - 0.75 * smooth(0.2, 0.5, pS);
    const az = (cur.az + sway + pointer.x * 3 * parFactor) * DEG;
    const el = (cur.el - pointer.y * 3 * parFactor) * DEG;
    dir.set(
      Math.sin(az) * Math.cos(el),
      Math.sin(el),
      Math.cos(az) * Math.cos(el),
    );
    tmpV.set(cur.tx, cur.ty, cur.tz);
    camera.position.copy(tmpV).addScaledVector(dir, CAM_DIST);
    camera.lookAt(tmpV);
    // During the dive, clip away everything more than 2 units in front of the
    // screen (the helmet and chair otherwise end up between camera and screen).
    camera.near = mix(1, CAM_DIST - 2, smooth(0.62, 0.8, pS));
    const asp = lw / lh;
    const W = asp * cur.H;
    camera.left = -(W / 2) * (1 + cur.cx);
    camera.right = (W / 2) * (1 - cur.cx);
    camera.top = (cur.H / 2) * (1 - cur.cy);
    camera.bottom = -(cur.H / 2) * (1 + cur.cy);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function animate(t: number, dt: number) {
    // steam
    for (let i = 0; i < STEAM; i++) {
      const ph = (t * 0.35 + i / STEAM) % 1;
      const s = 0.85 - ph * 0.55;
      tmpP.set(
        MUG_TOP[0] + Math.sin(ph * 7 + i * 1.9) * 0.45 - 0.2,
        MUG_TOP[1] + 0.3 + ph * 4.4,
        MUG_TOP[2] + Math.cos(ph * 5 + i) * 0.25,
      );
      tmpM.compose(tmpP, tmpQ.identity(), tmpS.set(s, s, s));
      steam.setMatrixAt(i, tmpM);
    }
    steam.instanceMatrix.needsUpdate = true;

    // cloud drifting inside the window
    const bx = WINDOW.x0 + 2 * (0.5 + 0.5 * Math.sin(t * 0.12));
    CLOUD.forEach(([ox, oy, w], i) => {
      tmpP.set(bx + ox + w / 2, 13.2 + oy + 0.5, 1.05);
      tmpM.compose(tmpP, tmpQ.identity(), tmpS.set(w, 1, 0.3));
      cloud.setMatrixAt(i, tmpM);
    });
    cloud.instanceMatrix.needsUpdate = true;
    cloud.visible = night < 0.5;

    // PC light strip pulse, lamp bulb
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    (stripMat.uniforms.uColor.value as Color)
      .copy(colourOf.G)
      .lerp(colourOf.g, pulse);
    (bulbMat.uniforms.uColor.value as Color)
      .copy(colourOf.b)
      .lerp(colourOf.w, night * 0.7);

    // watering pop
    if (bounceStart >= 0) {
      const k = clamp((t - bounceStart) / 0.4);
      const s = 1 + 0.28 * Math.sin(k * Math.PI) * (1 - k * 0.5);
      pivot.scale.set(1, s, 1);
      if (k >= 1) {
        bounceStart = -1;
        pivot.scale.set(1, 1, 1);
      }
    }

    // night crossfade and lights
    const nr = 1 - Math.exp(-dt * 4);
    night += (nightTarget - night) * nr;
    if (Math.abs(nightTarget - night) < 0.004) night = nightTarget;
    hemi.intensity = mix(2.7, 0.6, night);
    sun.intensity = mix(1.1, 0.25, night);
    lampLight.intensity = night * 42;
    post.uniforms.uNight.value = night;

    updateClock();
    screen.draw(pS, t);
  }

  function render(now: number) {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016;
    last = now;
    animT = still ? 0 : now / 1000;

    // damped progress, then damped camera
    if (!still) pS += (pTarget - pS) * (1 - Math.exp(-dt * 6));
    if (Math.abs(pTarget - pS) < 0.0004) pS = pTarget;
    const tg = keyframes(pS);
    const a = snapped ? 1 - Math.exp(-dt * 10) : 1;
    snapped = true;
    (Object.keys(cur) as (keyof Cam)[]).forEach(
      (k) => (cur[k] += (tg[k] - cur[k]) * a),
    );
    pointer.x += (pointerT.x - pointer.x) * (1 - Math.exp(-dt * 5));
    pointer.y += (pointerT.y - pointer.y) * (1 - Math.exp(-dt * 5));

    if (reveal > 0)
      reveal = Math.max(
        0,
        reveal - Math.min(1, (now - (lastReal || now)) / 1000) / 0.9,
      );
    lastReal = now;

    animate(animT, dt);
    applyCamera(animT);

    // lamp pool in texel space
    tmpV.set(...LAMP_BULB_POS).project(camera);
    post.uniforms.uPool.value.set(
      (tmpV.x * 0.5 + 0.5) * lw,
      (tmpV.y * 0.5 + 0.5) * lh,
      night > 0.01 ? (11 * lh) / cur.H : 0,
    );
    // ends at 0.97: pS is damped and only creeps toward 1, so a ramp ending at
    // 1 left the last Bayer threshold (63/64) on screen as a grid of dots
    post.uniforms.uDissolve.value = Math.max(reveal, smooth(0.85, 0.97, pS));

    // scene pass
    if (shadows) renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(sceneRT);
    renderer.render(scene, camera);

    // highlight mask pass
    if (highlight) {
      const saved: [Object3D, boolean][] = [];
      scene.children.forEach((c) => {
        if (c === hits || (c as { isLight?: boolean }).isLight) return;
        saved.push([c, c.visible]);
        c.visible = c.userData.obj === highlight;
      });
      hlMesh.visible = true;
      scene.overrideMaterial = maskOverride;
      renderer.setRenderTarget(maskRT);
      renderer.render(scene, camera);
      scene.overrideMaterial = null;
      hlMesh.visible = false;
      saved.forEach(([c, v]) => (c.visible = v));
    }

    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    lastRender = now;
    options.onProgress?.(pS);

    if (!readyFired) {
      readyFired = true;
      options.onReady?.();
    }
  }

  function moving() {
    return (
      reveal > 0 ||
      Math.abs(pTarget - pS) > 0.0004 ||
      night !== nightTarget ||
      bounceStart >= 0 ||
      pointer.distanceTo(pointerT) > 0.002
    );
  }

  function loop(now: number) {
    raf = 0;
    if (destroyed) return;
    if (still) {
      render(now);
      if (moving() || dirty) {
        dirty = false;
        raf = requestAnimationFrame(loop);
      }
      dirty = false;
      return;
    }
    if (!active) return;
    raf = requestAnimationFrame(loop);
    const raw = clamp(options.getProgress());
    if (Math.abs(raw - pTarget) > 1e-4) {
      pTarget = raw;
      lastActivity = now;
    }
    const busy = dirty || moving() || now - lastActivity < 500 || !readyFired;
    if (!busy && now - lastRender < 33) return;
    dirty = false;
    render(now);
  }

  function kick() {
    if (destroyed || raf) return;
    if (!still && !active) return;
    raf = requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------ api */
  const raycaster = new Raycaster();
  const ndc = new Vector2();

  const onLost = (e: Event) => {
    e.preventDefault();
    options.onLost?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  resize();
  updateClock(true);
  kick();

  return {
    setProgress(p) {
      pTarget = clamp(p);
      lastActivity = performance.now();
      kick();
    },
    setPointer(x, y) {
      if (mobile() || still) return;
      pointerT = new Vector2(clamp(x, -1, 1), clamp(y, -1, 1));
      lastActivity = performance.now();
      kick();
    },
    setHighlight,
    setNight(n) {
      nightTarget = n ? 1 : 0;
      if (still) night = nightTarget;
      dirty = true;
      kick();
    },
    water() {
      plantStage = (plantStage + 1) % stageMeshes.length;
      showStage();
      bounceStart = still ? -1 : performance.now() / 1000;
      dirty = true;
      kick();
      return plantStage;
    },
    pick(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      ndc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -(((clientY - rect.top) / rect.height) * 2 - 1),
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(hitMeshes, false)[0];
      return hit ? (hit.object.userData.id as HotspotId) : null;
    },
    clockLabel() {
      const { h, m } = kolkata();
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    },
    setActive(a) {
      if (still) return;
      active = a;
      if (a) {
        lastActivity = performance.now();
        last = 0;
        kick();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    resize,
    dispose() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      canvas.removeEventListener("webglcontextlost", onLost);
      tracked.forEach((t) => t.dispose());
      staticMesh.dispose();
      stageMeshes.forEach((m) => m.dispose());
      steam.dispose();
      cloud.dispose();
      hlMesh.dispose();
      sceneRT.depthTexture?.dispose();
      sceneRT.dispose();
      maskRT.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      ColorManagement.enabled = wasColorManagement;
    },
  };
}

export type { HotspotId };
