import * as THREE from 'three'

export function cloneSceneWithUniqueMaterials(scene: THREE.Object3D): THREE.Group {
  const clone = scene.clone(true) as THREE.Group
  clone.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh || !mesh.material) return
    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map((material) => material.clone())
    } else {
      mesh.material = mesh.material.clone()
    }
    mesh.castShadow = false
    mesh.receiveShadow = false
  })
  return clone
}

export function forEachMaterial(object: THREE.Object3D, callback: (material: THREE.Material) => void) {
  object.traverse((node) => {
    const mesh = node as THREE.Mesh
    if (!mesh.isMesh || !mesh.material) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    materials.forEach(callback)
  })
}

export function asStandardMaterial(material: THREE.Material): THREE.MeshStandardMaterial | null {
  return material instanceof THREE.MeshStandardMaterial ? material : null
}

