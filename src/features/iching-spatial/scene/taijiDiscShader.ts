import * as THREE from 'three'

export const TAIJI_TEXTURE_VERTEX_SHADER = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const TAIJI_STATIC_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - vec2(0.5);
    float radius = length(centered);
    if (radius > 0.5) discard;
    vec4 texel = texture2D(uMap, vUv);
    float edge = smoothstep(0.5, 0.47, radius);
    gl_FragColor = vec4(texel.rgb, uOpacity * edge);
  }
`

export const TAIJI_FLUID_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uAwake;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - vec2(0.5);
    float radius = length(centered);
    if (radius > 0.5) discard;
    vec4 texel = texture2D(uMap, vUv);
    float luma = dot(texel.rgb, vec3(0.30, 0.34, 0.36));
    float edge = smoothstep(0.5, 0.44, radius);
    float contrast = smoothstep(0.16, 0.88, luma);
    vec3 ink = mix(vec3(0.02, 0.018, 0.016), vec3(0.92, 0.90, 0.84), contrast);
    float alpha = edge * uOpacity * (0.34 + uAwake * 0.22) * (0.42 + contrast * 0.58);
    gl_FragColor = vec4(ink, alpha);
  }
`

export function makeTaijiTextureUniforms(map: THREE.Texture, opacity: number) {
  return {
    uMap: { value: map },
    uOpacity: { value: opacity },
  }
}

export function makeTaijiFluidUniforms(map: THREE.Texture, opacity: number, awake: number) {
  return {
    uMap: { value: map },
    uOpacity: { value: opacity },
    uAwake: { value: awake },
  }
}
