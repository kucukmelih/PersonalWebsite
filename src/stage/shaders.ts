/**
 * Perde sahnesinin gölgelendiricileri.
 *
 * Işık doğrusal uzayda hesaplanır. Sıra:
 *   LAMP    perdeye düşen lamba ışığı
 *   FIGURE  tasvir gölgesi (atlas), ışığı çarparak azaltır
 *   IMAGE   gerçek ekran görüntüsünün perdeye yansıyan, netleşen hâli
 *   SHAPE   düz dikdörtgen/daire gölge (yerleşim parçaları)
 *   DOWN/UP odaya yayılan ışıma, RAYS havadaki ışık hüzmesi
 *   FINAL   hepsinin birleşimi: oda, zemin yansıması, kumaş dokusu
 */

export const QUAD = /* glsl */ `#version 300 es
precision highp float;
uniform vec4 uQuad;
uniform float uRot;
uniform vec2 uView;
out vec2 vUv;
out vec2 vPos;
void main() {
  vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  vUv = c;
  vec2 p = c * uQuad.zw;
  float s = sin(uRot), k = cos(uRot);
  p = vec2(k * p.x - s * p.y, s * p.x + k * p.y) + uQuad.xy;
  vPos = p;
  vec2 n = p / uView * 2.0 - 1.0;
  gl_Position = vec4(n.x, -n.y, 0.0, 1.0);
}`;

export const FULL = /* glsl */ `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 c = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = c;
  gl_Position = vec4(c * 2.0 - 1.0, 0.0, 1.0);
}`;

const NOISE = /* glsl */ `
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;

export const LAMP = /* glsl */ `#version 300 es
precision highp float;
in vec2 vPos;
uniform vec4 uRect;
uniform vec2 uLamp;
uniform float uReach;
uniform float uPower;
uniform float uScale;
uniform float uSeed;
uniform vec3 uCore;
uniform vec3 uMid;
uniform vec3 uDeep;
out vec4 o;
${NOISE}
void main() {
  vec2 q = vPos - uRect.xy;
  vec2 d = vPos - uLamp;
  float r2 = dot(d, d) / (uReach * uReach);
  float i = pow(1.0 + r2, -1.5);
  float fold = vnoise(q * vec2(0.006, 0.0016) + uSeed) * 0.6 + vnoise(q * 0.0042 + uSeed * 3.1) * 0.4;
  i *= 0.86 + 0.28 * fold;
  vec3 c = mix(uDeep, uMid, smoothstep(0.04, 0.5, i));
  c = mix(c, uCore, smoothstep(0.5, 1.06, i) * 0.92);
  c *= 0.34 + 0.5 * i + 1.25 * i * i;
  vec2 e = min(q, uRect.zw - q);
  float edge = min(e.x, e.y);
  c *= mix(0.86, 1.0, smoothstep(0.0, 22.0, edge));
  float mask = clamp(edge * uScale + 0.5, 0.0, 1.0);
  o = vec4(c * uPower * mask, mask);
}`;

/** B-spline örnekleme: mip seviyelerinden pürüzsüz bulanıklık */
const CUBIC = (sampler: 'sampler2D' | 'sampler2DArray') => {
  const uv = sampler === 'sampler2D' ? 'vec2' : 'vec3';
  const at = (x: string, y: string) =>
    sampler === 'sampler2D' ? `vec2(${x}, ${y})` : `vec3(${x}, ${y}, uv.z)`;
  return /* glsl */ `
vec4 cubicAt(${sampler} t, ${uv} uv, float lod) {
  vec2 size = vec2(textureSize(t, int(lod)).xy);
  vec2 p = uv.xy * size - 0.5;
  vec2 f = fract(p);
  p -= f;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 a = (p - 0.5 + w1 / g0) / size;
  vec2 b = (p + 1.5 + w3 / g1) / size;
  return (textureLod(t, ${at('a.x', 'a.y')}, lod) * g0.x + textureLod(t, ${at('b.x', 'a.y')}, lod) * g1.x) * g0.y
       + (textureLod(t, ${at('a.x', 'b.y')}, lod) * g0.x + textureLod(t, ${at('b.x', 'b.y')}, lod) * g1.x) * g1.y;
}
vec4 soft(${sampler} t, ${uv} uv, float lod) {
  float l = max(0.0, lod);
  float k = floor(l);
  vec4 s = mix(cubicAt(t, uv, k), cubicAt(t, uv, k + 1.0), l - k);
  return mix(textureLod(t, uv, l), s, smoothstep(0.2, 1.0, l));
}`;
};

export const FIGURE = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 vUv;
uniform sampler2DArray uAtlas;
uniform float uLayer;
uniform vec2 uCell;
uniform float uLod;
uniform float uAlpha;
uniform float uFloorT;
uniform float uSharp;
uniform vec3 uTint;
uniform vec3 uAccent;
out vec4 o;
${CUBIC('sampler2DArray')}
void main() {
  vec2 uv = vec2(vUv.x, vUv.y) * uCell * 0.5 + 0.5;
  vec3 at = vec3(uv, uLayer);
  vec3 s = uSharp > 1.05 ? cubicAt(uAtlas, at, 0.0).rgb : soft(uAtlas, at, uLod).rgb;
  s = clamp((s - 0.5) * uSharp + 0.5, 0.0, 1.0);
  vec2 e = smoothstep(vec2(1.0), vec2(0.86), abs(vUv));
  float fade = uAlpha * mix(1.0, e.x * e.y, smoothstep(2.0, 5.0, uLod));
  float solid = clamp(s.r * fade, 0.0, 1.0);
  float skin = clamp(s.g * fade, 0.0, 1.0 - solid);
  float second = clamp(s.b * fade, 0.0, 1.0 - solid - skin);
  vec3 t = vec3(1.0 - solid * (1.0 - uFloorT)) - skin * (1.0 - uTint) - second * (1.0 - uAccent);
  o = vec4(max(t, vec3(uFloorT)), 1.0);
}`;

const ROUND = /* glsl */ `
float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}`;

export const IMAGE = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec4 uQuad;
uniform vec2 uHalf;
uniform vec4 uCrop;
uniform float uRadius;
uniform float uBezel;
uniform float uSoft;
uniform float uLod;
uniform float uAlpha;
uniform vec3 uWash;
out vec4 o;
${CUBIC('sampler2D')}
${ROUND}
void main() {
  vec2 p = vUv * uQuad.zw;
  float d = roundBox(p, uHalf, uRadius);
  float a = (1.0 - smoothstep(-uSoft, uSoft, d)) * uAlpha;
  vec2 inner = uHalf - uBezel;
  float di = roundBox(p, inner, max(0.0, uRadius - uBezel));
  float glass = 1.0 - smoothstep(-uSoft, uSoft, di);
  vec2 uv = (p / inner * 0.5 + 0.5) * uCrop.zw + uCrop.xy;
  vec3 c = soft(uTex, clamp(uv, 0.0, 1.0), uLod).rgb;
  o = vec4(c * uWash * glass * a, a);
}`;

export const SHAPE = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec4 uQuad;
uniform vec2 uHalf;
uniform float uRadius;
uniform float uSoft;
uniform float uAlpha;
uniform float uFloorT;
uniform float uSkin;
uniform vec3 uTint;
out vec4 o;
${ROUND}
void main() {
  vec2 p = vUv * uQuad.zw;
  float d = roundBox(p, uHalf, uRadius);
  float a = (1.0 - smoothstep(-uSoft, uSoft, d)) * uAlpha;
  a *= min(1.0, 1.4 * min(uHalf.x, uHalf.y) / uSoft);
  vec3 through = mix(vec3(uFloorT), uTint, uSkin);
  o = vec4(mix(vec3(1.0), through, a), 1.0);
}`;

export const DOWN = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
out vec4 o;
void main() {
  vec4 s = texture(uTex, vUv) * 4.0;
  s += texture(uTex, vUv + uTexel * vec2(-1, -1));
  s += texture(uTex, vUv + uTexel * vec2(1, -1));
  s += texture(uTex, vUv + uTexel * vec2(-1, 1));
  s += texture(uTex, vUv + uTexel * vec2(1, 1));
  o = s / 8.0;
}`;

export const UP = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform sampler2D uAdd;
uniform vec2 uTexel;
uniform float uMix;
out vec4 o;
void main() {
  vec4 s = texture(uTex, vUv + uTexel * vec2(-2, 0));
  s += texture(uTex, vUv + uTexel * vec2(2, 0));
  s += texture(uTex, vUv + uTexel * vec2(0, -2));
  s += texture(uTex, vUv + uTexel * vec2(0, 2));
  s += texture(uTex, vUv + uTexel * vec2(-1, 1)) * 2.0;
  s += texture(uTex, vUv + uTexel * vec2(1, 1)) * 2.0;
  s += texture(uTex, vUv + uTexel * vec2(1, -1)) * 2.0;
  s += texture(uTex, vUv + uTexel * vec2(-1, -1)) * 2.0;
  o = mix(texture(uAdd, vUv), s / 12.0, uMix);
}`;

export const RAYS = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uLampUv;
uniform float uReachUv;
out vec4 o;
void main() {
  const int N = 24;
  vec2 stepv = (uLampUv - vUv) * uReachUv / float(N);
  vec2 uv = vUv;
  vec3 c = vec3(0.0);
  float w = 1.0, sum = 0.0;
  for (int i = 0; i < N; i++) {
    c += texture(uTex, uv).rgb * w;
    sum += w;
    w *= 0.945;
    uv += stepv;
  }
  o = vec4(c / sum, 1.0);
}`;

export const FINAL = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uGlow;
uniform sampler2D uNear;
uniform sampler2D uRaysTex;
uniform vec2 uView;
uniform float uDpr;
uniform float uTime;
uniform vec4 uRects[6];
uniform int uCount;
uniform float uGlowGain;
uniform float uRayGain;
uniform vec4 uFloor;
uniform vec4 uRipple[3];
out vec4 o;
${NOISE}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

/** Işığın içindeki beyazı çıkarır, tonu ve parlaklığı korur: karanlıkta gri değil, renk kalır */
vec3 deepen(vec3 c, float k) {
  vec3 d = max(vec3(0.0), c - k * min(c.r, min(c.g, c.b)));
  float m = max(d.r, max(d.g, d.b));
  return m > 0.00001 ? d * max(c.r, max(c.g, c.b)) / m : vec3(0.0);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uView;

  // Kumaşa dokunulduğunda yayılan dalga
  vec2 bend = vec2(0.0);
  for (int i = 0; i < 3; i++) {
    vec4 r = uRipple[i];
    if (r.w > 0.001) {
      vec2 d = p - r.xy;
      float l = max(1.0, length(d));
      float front = r.z * 620.0;
      float k = (l - front) / 90.0;
      bend += d / l * sin(k * 3.2) * exp(-k * k) * r.w * 13.0;
    }
  }
  vec2 bendUv = vec2(bend.x, -bend.y) / uView;

  vec4 s = texture(uScene, vUv + bendUv * step(0.0001, dot(bend, bend)));
  vec3 c = vec3(0.0);

  // Odaya yayılan ışık
  vec3 glow = texture(uGlow, vUv).rgb + texture(uRaysTex, vUv).rgb * uRayGain;
  c += deepen(glow, 0.9) * uGlowGain;

  // Zemin: perdenin önündeki yere düşen, uzaklaştıkça dağılan yansıma
  if (uFloor.y > 0.0) {
    float below = p.y - uFloor.x;
    if (below > 0.0) {
      float t = below / uFloor.z;
      float rough = (vnoise(vec2(p.x * 0.03, p.y * 0.22)) - 0.5) * 22.0 * (0.25 + t);
      vec2 m = vec2(p.x + rough, uFloor.x - below * 1.06);
      vec2 muv = vec2(m.x / uView.x, 1.0 - m.y / uView.y);
      vec3 near = texture(uNear, muv).rgb;
      vec3 far = texture(uGlow, muv).rgb;
      vec3 refl = mix(near, far, smoothstep(0.0, 0.7, t));
      float fall = exp(-t * 3.4) * smoothstep(0.0, 0.015, t);
      c += deepen(refl, 0.62) * fall * uFloor.y * 0.3 * (0.6 + 0.4 * vnoise(vec2(p.x * 0.09, p.y * 0.7)));
    }
  }

  // Zemin ne kadar parlarsa parlasın üstündeki açık yazı okunur: parlaklık yumuşakça 0,12'de durur
  float bright = dot(c, vec3(0.2126, 0.7152, 0.0722));
  if (bright > 0.06) c *= (0.06 + 0.06 * (1.0 - exp((0.06 - bright) / 0.06))) / bright;

  // Perdenin kendisi: pamuklu dokuma, kenarda dikiş payı
  if (s.a > 0.001) {
    vec2 q = p;
    vec4 rect = vec4(0.0, 0.0, uView);
    for (int i = 0; i < 6; i++) {
      if (i >= uCount) break;
      vec4 r = uRects[i];
      if (p.x >= r.x - 1.0 && p.y >= r.y - 1.0 && p.x <= r.x + r.z + 1.0 && p.y <= r.y + r.w + 1.0) { rect = r; break; }
    }
    q = p - rect.xy + bend * 0.6;
    float warp = vnoise(vec2(q.x * 0.9, q.y * 0.05)) + vnoise(vec2(q.x * 0.42, q.y * 0.017)) * 0.45;
    float weft = vnoise(vec2(q.x * 0.05, q.y * 0.9)) + vnoise(vec2(q.x * 0.017, q.y * 0.42)) * 0.45;
    float cloth = 1.0 + (warp + weft - 1.45) * 0.06;
    vec2 e = min(q, rect.zw - q);
    float edge = min(e.x, e.y);
    float hem = smoothstep(5.0, 6.0, edge) - smoothstep(6.6, 7.6, edge);
    cloth *= 1.0 - 0.16 * hem;
    float relief = dot(bend, vec2(0.7, 0.7)) * 0.03;
    c = mix(c, s.rgb * (cloth + relief), s.a);
  }

  // Rengi koruyan ton eşleme: yalnız çok parlak yerler beyaza açılır
  float peak = max(c.r, max(c.g, c.b));
  c *= (1.0 - exp(-peak * 1.3)) / max(peak, 0.0001);
  c = mix(c, vec3(1.0), smoothstep(1.1, 3.6, peak) * 0.55);
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0031308)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  c += (ign(gl_FragCoord.xy + fract(uTime) * 7.0) - 0.5) / 255.0 * 1.6;
  o = vec4(c, 1.0);
}`;
