/*
 * Raw WebGL2 shaders for the live sky.
 *
 * Fragment structure: gradient sky -> stars -> sun / moon (+ halos) ->
 * four parallax cloud layers (far to near), each: periodic vertical belt mask,
 * pointer domain-warp, fbm density, light-offset second sample for top-edge
 * highlights, 4-band soft posterise into the palette ramp -> film grain.
 */

export const VERTEX_SHADER = /* glsl */ `#version 300 es
void main() {
  // Attribute-less full-screen triangle.
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = /* glsl */ `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;      // seconds of drift
uniform float uScroll;    // damped scrollY in screens
uniform float uProg;      // 0..1 progress down the page
uniform vec2 uPtr;        // pointer, uv (y up)
uniform float uPtrStr;    // 0..1
uniform float uGrain;     // grain seed
uniform vec3 uTop;
uniform vec3 uBot;
uniform vec3 uGlow;
uniform vec3 uWarm;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform float uCover;
uniform float uStars;
uniform float uSunAmt;
uniform float uMoonAmt;
uniform vec2 uSun;
uniform vec2 uMoon;

out vec4 outColor;

float gTh;
float gAsp;
vec2 gPtr;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 ROT = mat2(0.80, 0.60, -0.60, 0.80);

float fbm(vec2 p, int n) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    if (i >= n) break;
    s += a * vnoise(p);
    p = ROT * p * 2.03 + 17.1;
    a *= 0.5;
  }
  return s / (1.0 - pow(0.5, float(n)));
}

const float SC[4]  = float[4](1.55, 1.25, 1.00, 0.78);   // feature scale
const float SPD[4] = float[4](0.004, 0.008, 0.014, 0.024); // drift
const float PAR[4] = float[4](0.10, 0.22, 0.42, 0.78);   // scroll parallax
const float CEN[4] = float[4](0.76, 0.56, 0.36, 0.17);   // belt centre (screen height)
const float PER[4] = float[4](1.9, 1.6, 1.4, 1.25);      // belt period while descending
const float UPW[4] = float[4](0.30, 0.30, 0.32, 0.34);   // belt half-height above
const float DNW[4] = float[4](0.20, 0.20, 0.20, 0.22);   // below (flatter undersides)
const float PTR[4] = float[4](0.25, 0.5, 0.8, 1.0);      // pointer influence
const float FAR[4] = float[4](0.55, 0.35, 0.16, 0.0);    // haze toward sky colour
const float OPA[4] = float[4](0.78, 0.86, 0.94, 0.98);
const int   OCT[4] = int[4](4, 4, 5, 5);

vec4 cloudLayer(int i, vec2 p, vec3 haze) {
  float par = PAR[i];
  float ly = p.y - uScroll * par;
  float per = PER[i];
  float yw = mod(ly - CEN[i] + per * 0.5, per) - per * 0.5;
  float bm = yw > 0.0 ? 1.0 - yw / UPW[i] : 1.0 + yw / DNW[i];
  if (bm <= 0.02) return vec4(0.0);          // early out: outside this belt
  bm = smoothstep(0.0, 1.0, clamp(bm, 0.0, 1.0));

  // Pointer parts the clouds: sample from nearer the cursor, and thin them.
  vec2 dv = p - gPtr;
  float r2 = dot(dv, dv);
  float f = exp(-r2 / 0.045) * uPtrStr * PTR[i];
  vec2 pw = p - dv / (sqrt(r2) + 0.001) * f * 0.13;

  float sc = SC[i];
  vec2 q = vec2((pw.x + uTime * SPD[i]) * sc * 0.95, (pw.y - uScroll * par) * sc * 2.2);
  q += float(i) * 31.7;

  float d = fbm(q, OCT[i]);
  float dm = d + (vnoise(q * 6.5) - 0.5) * 0.05 - (1.0 - bm) * 0.45 - f * 0.2;
  float a = smoothstep(gTh, gTh + 0.055, dm);
  if (a <= 0.0) return vec4(0.0);

  // Second, light-offset sample: where density drops toward the light we are on a lit edge.
  float d2 = fbm(q + vec2(-0.10, 0.34), 3);
  float lit = clamp((d - d2) * 9.0 + 0.45, 0.0, 1.0);
  float thick = clamp((dm - gTh) / 0.2, 0.0, 1.0);
  float vert = clamp(yw / UPW[i] * 0.5 + 0.5, 0.0, 1.0);
  float tone = clamp(0.42 * lit + 0.40 * vert + 0.12 * (1.0 - thick) + 0.12, 0.0, 1.0);

  // Soft posterise into 4 tonal bands (gouache feel).
  float t3 = tone * 3.0;
  float b = floor(t3) + smoothstep(0.36, 0.64, fract(t3));
  vec3 col = b < 1.0 ? mix(uC0, uC1, b)
           : b < 2.0 ? mix(uC1, uC2, b - 1.0)
           :           mix(uC2, uC3, b - 2.0);
  col += uGlow * 0.10 * lit * (1.0 - thick) * (0.2 + 0.8 * uSunAmt);
  col = mix(col, haze, FAR[i] * 0.55);
  return vec4(col, a * OPA[i]);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  gAsp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * gAsp, uv.y);
  gPtr = vec2(uPtr.x * gAsp, uPtr.y);
  gTh = 0.54 - 0.16 * uCover * (1.0 - 0.55 * smoothstep(0.75, 1.0, uProg));

  // Gradient: descending drags the view toward the horizon colour, lighter and warmer.
  float t = 1.0 - uv.y;
  t = t * (1.0 - 0.4 * uProg) + 0.4 * uProg;
  vec3 top = mix(uTop, uBot, uProg * 0.25);
  vec3 bot = mix(uBot, uWarm, uProg * 0.6);
  vec3 col = mix(top, bot, t);
  vec3 haze = mix(col, bot, 0.5);

  // Stars (far, barely move). Cheap single-cell hash.
  if (uStars > 0.01) {
    vec2 sp = vec2(p.x, p.y - uScroll * 0.02) * uRes.y / 22.0;
    vec2 id = floor(sp);
    vec2 fr = fract(sp);
    float rnd = hash21(id);
    if (rnd > 0.83) {
      vec2 pos = vec2(hash21(id + 1.7), hash21(id + 9.2)) * 0.5 + 0.25;
      float size = 0.07 + 0.09 * hash21(id + 4.1);
      float tw = 0.65 + 0.35 * sin(uTime * (1.2 + rnd * 2.0) + rnd * 60.0);
      float s = smoothstep(size, 0.0, length(fr - pos)) * tw;
      s *= smoothstep(0.05, 0.7, uv.y);
      col += vec3(1.0, 0.97, 0.9) * s * uStars * 0.9;
    }
  }

  // Sun: warm disc and glow.
  if (uSunAmt > 0.01) {
    vec2 sc = vec2(uSun.x * gAsp, uSun.y + uScroll * 0.12);
    float d = length(p - sc);
    float glow = exp(-d * 5.5) * 0.16 + exp(-d * 16.0) * 0.38;
    col += uGlow * glow * uSunAmt * 0.95;
    vec3 sunCol = mix(uGlow, vec3(1.0, 0.92, 0.70), 0.75);
    col = mix(col, sunCol, smoothstep(0.052, 0.044, d) * uSunAmt);
  }

  // Moon: soft crescent with a halo.
  if (uMoonAmt > 0.01) {
    vec2 mc = vec2(uMoon.x * gAsp, uMoon.y + uScroll * 0.12);
    vec2 q = p - mc;
    float r = 0.046;
    float d = length(q);
    col += uGlow * (exp(-d * 9.0) * 0.30 + exp(-d * 28.0) * 0.25) * uMoonAmt;
    float disc = smoothstep(r, r - 0.007, d);
    float cut = smoothstep(r * 0.96, r * 0.96 - 0.007, length(q - vec2(r * 0.44, r * 0.14)));
    float cres = clamp(disc - cut, 0.0, 1.0);
    vec3 moonCol = mix(uGlow, vec3(1.0, 0.97, 0.88), 0.55);
    col = mix(col, moonCol, cres * uMoonAmt);
    col = mix(col, moonCol, disc * 0.07 * uMoonAmt);
  }

  // Clouds, far to near.
  for (int i = 0; i < 4; i++) {
    vec4 c = cloudLayer(i, p, haze);
    col = mix(col, c.rgb, c.a);
  }

  // Subtle film grain (amplitude 0.04 => +/-2%).
  col += (hash21(gl_FragCoord.xy + uGrain * vec2(37.0, 91.0)) - 0.5) * 0.04;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
