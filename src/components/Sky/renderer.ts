import type { RGB, SkyState } from "./palette";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shader";

export interface FrameInput {
  state: SkyState;
  time: number;
  /** Damped scrollY in screens. */
  scroll: number;
  /** 0..1 progress down the page. */
  progress: number;
  /** Pointer in uv (y up). */
  pointer: readonly [number, number];
  pointerStrength: number;
  grain: number;
}

export interface SkyRenderer {
  resize(width: number, height: number): void;
  draw(frame: FrameInput): void;
  dispose(): void;
}

const UNIFORMS = [
  "uRes", "uTime", "uScroll", "uProg", "uPtr", "uPtrStr", "uGrain",
  "uTop", "uBot", "uGlow", "uWarm", "uC0", "uC1", "uC2", "uC3",
  "uCover", "uStars", "uSunAmt", "uMoonAmt", "uSun", "uMoon",
] as const;

type UniformName = (typeof UNIFORMS)[number];

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("[sky] shader compile failed:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Create the renderer, or null when WebGL2 / the shaders are unavailable. */
export function createSkyRenderer(canvas: HTMLCanvasElement): SkyRenderer | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vs || !fs || !program) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("[sky] program link failed:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.useProgram(program);

  const loc = {} as Record<UniformName, WebGLUniformLocation | null>;
  for (const name of UNIFORMS) loc[name] = gl.getUniformLocation(program, name);

  const v3 = (name: UniformName, c: RGB) => gl.uniform3f(loc[name], c[0], c[1], c[2]);

  return {
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    },
    draw(f) {
      const s = f.state;
      gl.uniform2f(loc.uRes, canvas.width, canvas.height);
      gl.uniform1f(loc.uTime, f.time);
      gl.uniform1f(loc.uScroll, f.scroll);
      gl.uniform1f(loc.uProg, f.progress);
      gl.uniform2f(loc.uPtr, f.pointer[0], f.pointer[1]);
      gl.uniform1f(loc.uPtrStr, f.pointerStrength);
      gl.uniform1f(loc.uGrain, f.grain);
      v3("uTop", s.top);
      v3("uBot", s.bottom);
      v3("uGlow", s.glow);
      v3("uWarm", s.warm);
      v3("uC0", s.cloud[0]);
      v3("uC1", s.cloud[1]);
      v3("uC2", s.cloud[2]);
      v3("uC3", s.cloud[3]);
      gl.uniform1f(loc.uCover, s.cover);
      gl.uniform1f(loc.uStars, s.stars);
      gl.uniform1f(loc.uSunAmt, s.sunAmt);
      gl.uniform1f(loc.uMoonAmt, s.moonAmt);
      gl.uniform2f(loc.uSun, s.sun[0], s.sun[1]);
      gl.uniform2f(loc.uMoon, s.moon[0], s.moon[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.bindVertexArray(null);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
