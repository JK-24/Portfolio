import { useGLTF } from "@react-three/drei"

export default function World() {
  const { scene } = useGLTF("/models/world.glb")

  return (
    <primitive 
      object={scene} 
      scale={1} 
      position={[0, 0, 0]} 
    />
  )
}