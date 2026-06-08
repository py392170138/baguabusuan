import * as THREE from 'three'

export const VIDEO_ALPHA_VERTEX_SHADER = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const VIDEO_ALPHA_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform sampler2D uMatte;
  uniform float uOpacity;
  uniform float uUseMatte;
  varying vec2 vUv;

  void main() {
    vec4 color = texture2D(uMap, vUv);
    float matte = mix(color.a, texture2D(uMatte, vUv).r, uUseMatte);
    gl_FragColor = vec4(color.rgb, matte * uOpacity);
  }
`

export function makeVideoAlphaUniforms(map: THREE.Texture, matte: THREE.Texture, opacity: number, useMatte: boolean) {
  return {
    uMap: { value: map },
    uMatte: { value: matte },
    uOpacity: { value: opacity },
    uUseMatte: { value: useMatte ? 1 : 0 },
  }
}
