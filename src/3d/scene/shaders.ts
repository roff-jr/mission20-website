import { Color, ShaderMaterial } from "three";
import { EYE_HEIGHT } from "../room";

const worldVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

/**
 * The open field beyond the wall: atmosphere and one hairline horizon. It is
 * distance, not a landscape, and there is never a sun in it.
 */
const beyondFragment = /* glsl */ `
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 ground;
  uniform float horizonY;
  uniform float line;
  varying vec3 vWorld;
  void main() {
    float h = vWorld.y - horizonY;
    vec3 sky = mix(horizon, zenith, smoothstep(0.0, 9.0, h));
    vec3 below = mix(horizon, ground, smoothstep(0.0, 1.2, -h));
    vec3 c = h >= 0.0 ? sky : below;
    float px = fwidth(vWorld.y);
    float hairline = 1.0 - smoothstep(0.35 * px, 1.1 * px, abs(h));
    c = mix(c, ground * 0.8, hairline * line);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * The ground outside the opening: it recedes into the haze at the horizon,
 * so the opening reads as distance rather than a lit panel.
 */
const outsideFragment = /* glsl */ `
  uniform vec3 horizon;
  uniform vec3 ground;
  uniform float start;
  varying vec3 vWorld;
  void main() {
    float d = max(0.0, start - vWorld.z);
    float t = pow(smoothstep(0.0, 90.0, d), 0.45);
    vec3 c = mix(ground * 0.9, horizon, t);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function beyondMaterial() {
  return new ShaderMaterial({
    vertexShader: worldVertex,
    fragmentShader: beyondFragment,
    uniforms: {
      zenith: { value: new Color() },
      horizon: { value: new Color() },
      ground: { value: new Color() },
      horizonY: { value: EYE_HEIGHT },
      line: { value: 0.5 },
    },
  });
}

export function outsideMaterial(start: number) {
  return new ShaderMaterial({
    vertexShader: worldVertex,
    fragmentShader: outsideFragment,
    uniforms: {
      horizon: { value: new Color() },
      ground: { value: new Color() },
      start: { value: start },
    },
  });
}
