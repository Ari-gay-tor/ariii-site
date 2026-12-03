/*
 * Post-process pass: the low-res scene is dithered, quantised to the site's
 * palette, outlined from depth discontinuities, highlighted and dissolved.
 *
 * The scene target stores alpha as a material tag: 0 = background, ~0.7 =
 * emissive (screen, bulb, light strip: never darkened by night mode), 1 = solid.
 */

export const PAL_N = 18;

export const postVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const postFragment = /* glsl */ `
precision highp float;
#define PAL_N ${PAL_N}

uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform sampler2D tMask;
uniform vec2 uRes;
uniform vec3 uPalDay[PAL_N];
uniform vec3 uPalNight[PAL_N];
uniform vec3 uInk;
uniform vec3 uInkNight;
uniform vec3 uHi;
uniform vec3 uWarm;
uniform vec3 uPool;       // lamp pool: centre in texels (xy), radius in texels (z)
uniform float uNight;     // 0 day .. 1 night, crossfaded with a dither
uniform float uDissolve;  // 0 visible .. 1 gone
uniform float uDepthScale;
uniform float uHasMask;
uniform float uSpread;

varying vec2 vUv;

float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x * 0.5 + a.y * a.y * 0.75);
}
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

float dep(vec2 o) { return texture2D(tDepth, vUv + o / uRes).r; }
float msk(vec2 o) { return texture2D(tMask, vUv + o / uRes).r; }

vec3 nearest(vec3 c, bool night) {
  vec3 best = night ? uPalNight[0] : uPalDay[0];
  vec3 dv = c - best;
  float bd = dot(dv, dv);
  for (int i = 1; i < PAL_N; i++) {
    vec3 p = night ? uPalNight[i] : uPalDay[i];
    vec3 d = c - p;
    float dd = dot(d, d);
    if (dd < bd) { bd = dd; best = p; }
  }
  return best;
}

void main() {
  vec2 px = floor(vUv * uRes);

  // dissolve: Bayer-ordered, pixels leave in threshold order
  if (uDissolve >= 0.999 || bayer8(px) < uDissolve) { gl_FragColor = vec4(0.0); return; }

  vec4 sc = texture2D(tScene, vUv);
  bool bg = sc.a < 0.35;
  bool emi = !bg && sc.a < 0.9;

  // ink outline: this texel is farther than a neighbour by more than a threshold
  float d0 = dep(vec2(0.0));
  float t = 0.8 / uDepthScale;
  float ink = 0.0;
  ink = max(ink, step(t, d0 - dep(vec2(1.0, 0.0))));
  ink = max(ink, step(t, d0 - dep(vec2(-1.0, 0.0))));
  ink = max(ink, step(t, d0 - dep(vec2(0.0, 1.0))));
  ink = max(ink, step(t, d0 - dep(vec2(0.0, -1.0))));

  // highlight outline: outside the hovered object's mask
  float m0 = 0.0;
  float mN = 0.0;
  if (uHasMask > 0.5) {
    m0 = msk(vec2(0.0));
    mN = max(max(msk(vec2(1.0, 0.0)), msk(vec2(-1.0, 0.0))), max(msk(vec2(0.0, 1.0)), msk(vec2(0.0, -1.0))));
  }
  bool hiEdge = m0 < 0.5 && mN > 0.5;

  if (bg && ink < 0.5 && !hiEdge) { gl_FragColor = vec4(0.0); return; }

  // night: dithered crossfade of palettes, plus a warm lamp pool that keeps the day palette
  float poolK = 0.0;
  if (uPool.z > 0.5) {
    float r = length(px + 0.5 - uPool.xy);
    poolK = (1.0 - smoothstep(uPool.z * 0.2, uPool.z, r)) * uNight;
  }
  bool inPool = poolK > bayer4(px + vec2(2.0, 3.0));
  bool nightPix = uNight > bayer8(px + vec2(5.0, 1.0)) && !emi && !inPool;

  vec3 col = sc.rgb;
  if (m0 > 0.5) col = mix(col, vec3(1.0), 0.16);
  if (inPool && !emi) col *= uWarm;

  vec3 q = col + (bayer4(px) - 0.5) * uSpread;
  vec3 outc = nearest(q, nightPix);
  if (ink > 0.5) outc = nightPix ? uInkNight : uInk;
  if (hiEdge) outc = uHi;

  gl_FragColor = vec4(outc, 1.0);
}
`;

/** Unlit, tagged-as-emissive material (alpha 0.7 in the scene target). */
export const emissiveVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 p = vec4(position, 1.0);
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * p;
}
`;

export const emissiveFragment = /* glsl */ `
uniform vec3 uColor;
uniform sampler2D uMap;
uniform float uUseMap;
varying vec2 vUv;
void main() {
  vec3 c = uUseMap > 0.5 ? texture2D(uMap, vUv).rgb : uColor;
  gl_FragColor = vec4(c, 0.7);
}
`;
