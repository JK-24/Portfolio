import { Canvas } from "@react-three/fiber"
import { ScrollControls } from "@react-three/drei"
import { Physics } from "@react-three/rapier"
import Car from "./components/Car"
import World from "./components/World"

export default function App() {
  return (
    <Canvas
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh"
      }}
      camera={{ position: [0, 5, 10], fov: 60 }}
    >
      {/* LIGHTS */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} intensity={1} />

      <ScrollControls pages={5}>
        <Physics gravity={[0, -9.81, 0]}>
          
          <World />
          <Car />

        </Physics>
      </ScrollControls>
      <axesHelper args={[5]} />
    </Canvas>
  )
}