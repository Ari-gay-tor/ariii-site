import {
  CHAIR,
  CLOCK,
  CLOCK_CENTRE,
  DESK,
  GAMES,
  HELMET,
  KEYBOARD,
  LAMP,
  LAMP_BULB,
  MONITOR,
  MONITOR_SCREEN,
  MOUSE,
  MUG,
  PC,
  PC_STRIP,
  PLANT_STAGES,
  SHELF,
  SILL,
  TRAY,
} from "./models";
import type { Box, HotspotId, ObjectId, Voxel, VoxelModel } from "./types";

/**
 * The room as a voxel grid. x grows to the right wall, z toward the viewer,
 * y up. Two back walls: x = 0 (left) and z = 0 (right). Units are voxels.
 */
export const ROOM = { w: 20, d: 20, h: 18, floorTop: 2 } as const;

/** Anchor (min corner) of each placed model, so the engine can place animated parts. */
export const ANCHORS = {
  monitor: [4, 8, 1],
  plant: [14, 13, 1],
  lamp: [1, 8, 1],
  pc: [16, 2, 1],
  clock: [1, 11, 14],
  mug: [2, 8, 4],
} as const;

export const HITBOXES: Record<HotspotId, Box> = {
  monitor: { min: [4, 8, 1], max: [13, 16, 3] },
  plant: { min: [14, 11, 1], max: [19, 17, 4] },
  lamp: { min: [1, 8, 1], max: [4, 15, 4] },
  shelf: { min: [1, 9, 2], max: [4, 17, 10] },
  helmet: { min: [1, 11, 10], max: [4, 16, 14] },
  pc: { min: [16, 2, 1], max: [19, 10, 6] },
  clock: { min: [1, 11, 14], max: [2, 16, 19] },
};

/** Monitor screen plane in world units: centre x, y, z and size. */
export const SCREEN = {
  cx: ANCHORS.monitor[0] + MONITOR_SCREEN.x + MONITOR_SCREEN.w / 2,
  cy: ANCHORS.monitor[1] + MONITOR_SCREEN.y + MONITOR_SCREEN.h / 2,
  cz: ANCHORS.monitor[2] + MONITOR_SCREEN.z,
  w: MONITOR_SCREEN.w,
  h: MONITOR_SCREEN.h,
};

export const LAMP_BULB_POS: [number, number, number] = [
  ANCHORS.lamp[0] + LAMP_BULB.x,
  ANCHORS.lamp[1] + LAMP_BULB.y,
  ANCHORS.lamp[2] + LAMP_BULB.z,
];

export const PC_STRIP_BOX = {
  x: ANCHORS.pc[0] + PC_STRIP.x,
  y0: ANCHORS.pc[1] + PC_STRIP.y0,
  y1: ANCHORS.pc[1] + PC_STRIP.y1,
  z: ANCHORS.pc[2] + PC_STRIP.z,
};

export const CLOCK_POS: [number, number, number] = [
  ANCHORS.clock[0] + CLOCK_CENTRE.x,
  ANCHORS.clock[1] + CLOCK_CENTRE.y,
  ANCHORS.clock[2] + CLOCK_CENTRE.z,
];

export const MUG_TOP: [number, number, number] = [
  ANCHORS.mug[0] + 1,
  ANCHORS.mug[1] + 3,
  ANCHORS.mug[2] + 1,
];

/** Window glass in the z = 0 wall (x0..x1, y0..y1 inclusive). */
export const WINDOW = { x0: 14, x1: 18, y0: 12, y1: 16 };

/** Tray anchor for each plant stage model. */
export const PLANT_ANCHOR = ANCHORS.plant;

const key = (x: number, y: number, z: number) => x + 64 * (y + 64 * z);

export class VoxelWorld {
  readonly cells = new Map<number, { ch: string; obj: ObjectId }>();

  set(x: number, y: number, z: number, ch: string, obj: ObjectId = "room") {
    this.cells.set(key(x, y, z), { ch, obj });
  }

  has(x: number, y: number, z: number) {
    return this.cells.has(key(x, y, z));
  }

  stamp(
    model: VoxelModel,
    ox: number,
    oy: number,
    oz: number,
    obj: ObjectId = "room",
  ) {
    model.forEach((layer, y) =>
      layer.forEach((row, z) => {
        for (let x = 0; x < row.length; x++) {
          const ch = row[x];
          if (ch !== "." && ch !== " ")
            this.set(ox + x, oy + y, oz + z, ch, obj);
        }
      }),
    );
  }

  /** Number of filled cells among the 26 neighbours. */
  neighbours(x: number, y: number, z: number) {
    let n = 0;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++)
          if ((dx || dy || dz) && this.has(x + dx, y + dy, z + dz)) n++;
    return n;
  }

  /** Voxels with at least one open face, each with a baked neighbour count. */
  surface(): (Voxel & { n: number })[] {
    const out: (Voxel & { n: number })[] = [];
    this.cells.forEach((c, k) => {
      const x = k % 64;
      const y = Math.floor(k / 64) % 64;
      const z = Math.floor(k / 4096);
      const buried =
        this.has(x + 1, y, z) &&
        this.has(x - 1, y, z) &&
        this.has(x, y + 1, z) &&
        this.has(x, y - 1, z) &&
        this.has(x, y, z + 1) &&
        this.has(x, y, z - 1);
      if (!buried)
        out.push({
          x,
          y,
          z,
          ch: c.ch,
          obj: c.obj,
          n: this.neighbours(x, y, z),
        });
    });
    return out;
  }
}

/** Build every static voxel in the room. Animated parts (plant stages, steam, hands...) are separate meshes. */
export function buildRoom(): VoxelWorld {
  const w = new VoxelWorld();
  const { w: W, d: D, floorTop } = ROOM;

  // floor: two layers thick so the cut-away edge reads as a slab
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      w.set(x, 0, z, "N");
      w.set(x, 1, z, z % 5 === 0 ? "N" : "n");
    }
  }

  // two back walls with baseboards and a cap
  for (let y = floorTop; y < ROOM.h; y++) {
    const ch = y === floorTop ? "C" : y === ROOM.h - 1 ? "C" : "c";
    for (let i = 0; i < W; i++) {
      w.set(0, y, i, ch);
      w.set(i, y, 0, ch);
    }
  }

  // window in the z = 0 wall: sky glass, white frame and mullions
  for (let x = WINDOW.x0 - 1; x <= WINDOW.x1 + 1; x++) {
    for (let y = WINDOW.y0 - 1; y <= WINDOW.y1 + 1; y++) {
      const inside =
        x >= WINDOW.x0 && x <= WINDOW.x1 && y >= WINDOW.y0 && y <= WINDOW.y1;
      if (!inside) {
        w.set(x, y, 0, "w");
      } else if (x === 16 || y === 14) {
        w.set(x, y, 0, "w");
      } else {
        w.set(x, y, 0, y >= 15 ? "S" : "s");
      }
    }
  }

  // lavender rug with a pink border, on the floor in front of the desk
  for (let x = 4; x <= 14; x++) {
    for (let z = 8; z <= 17; z++) {
      const edge = x === 4 || x === 14 || z === 8 || z === 17;
      const ring = x === 5 || x === 13 || z === 9 || z === 16;
      w.set(x, 1, z, edge ? "L" : ring ? "p" : "l");
    }
  }

  // furniture
  w.stamp(DESK, 1, floorTop, 1);
  w.stamp(CHAIR, 6, floorTop, 7);
  w.stamp(KEYBOARD, 5, 8, 4);
  w.stamp(MOUSE, 13, 8, 4);
  w.stamp(MUG, ...ANCHORS.mug);

  // hotspot objects
  w.stamp(MONITOR, ...ANCHORS.monitor, "monitor");
  w.stamp(LAMP, ...ANCHORS.lamp, "lamp");
  w.stamp(PC, ...ANCHORS.pc, "pc");
  w.stamp(CLOCK, ...ANCHORS.clock, "clock");

  // shelf: board, four game spines, helmet
  w.stamp(SHELF, 1, 9, 2, "shelf");
  GAMES.forEach((g, i) => w.stamp(g.model, 1, 11, 2 + i * 2, "shelf"));
  w.stamp(HELMET, 1, 11, 10, "helmet");

  // sill and tray belong to the plant hotspot; the growing parts are separate meshes
  w.stamp(SILL, 14, 11, 1, "plant");
  w.stamp(TRAY, 14, 12, 1, "plant");

  return w;
}

/** Plant stage models and the world position they are anchored at. */
export const PLANT = { stages: PLANT_STAGES, anchor: PLANT_ANCHOR };
