import { Canvas } from "@react-three/fiber"
import { Grid } from "@react-three/drei"
import { ScrollControls } from "@react-three/drei"
import Car from "./components/Car"
import World from "./components/world"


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

      {/* GROUND */}
      <Grid
      position={[0, -0.01, 0]}
      args={[100, 100]}   // size, divisions
      cellSize={1}
      cellThickness={0.5}
      cellColor="#6f6f6f"
      sectionSize={5}
      sectionThickness={1}
      sectionColor="#9d4b4b"
      fadeDistance={100}
      fadeStrength={1}
      />
      
      <ScrollControls pages={5}>
        {/* CAR */}
        <Car />
      </ScrollControls>

      {/* WORLD */}
      <World />
    </Canvas>
  )
}