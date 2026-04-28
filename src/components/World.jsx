import { useGLTF } from "@react-three/drei"
import { RigidBody } from "@react-three/rapier"

export default function World() {
  const { scene } = useGLTF("/models/free_low_poly_forest.glb")

  return (
    <>
      {/* 🌍 Visual World */}
      <primitive 
      object={scene} 
      scale={1} 
      position={[0, 2, 0]} 
      name="WORLD"
    />

      {/* 🟩 Invisible Ground Collider */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh
          position={[0, 2, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial visible={false} />
        </mesh>
      </RigidBody>
    </>
  )
}