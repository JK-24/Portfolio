import { useRef, useEffect } from "react"
import { useFrame } from "@react-three/fiber"
import { useGLTF, useScroll } from "@react-three/drei"
import * as THREE from "three"

// Load model
function CarModel() {
  const { scene } = useGLTF("/models/Convertible.glb")
  return (
    <primitive
      object={scene}
      scale={0.02}
      rotation={[0, Math.PI, 0]}
    />
  )
}

export default function Car() {
  const carRef = useRef()
  const velocity = useRef(0)

  const scroll = useScroll()
  const lastScroll = useRef(0)

  // 🔥 NEW (fix snapping)
  const scrollBase = useRef(0)
  const wasDriving = useRef(false)

  const keys = useRef({
    w: false,
    a: false,
    s: false,
    d: false,
  })

  useEffect(() => {
    const down = (e) => (keys.current[e.key.toLowerCase()] = true)
    const up = (e) => (keys.current[e.key.toLowerCase()] = false)

    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)

    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [])

  useFrame((state, delta) => {
    if (!carRef.current) return

    const scrollOffset = scroll.offset

    const isDriving =
      keys.current.w ||
      keys.current.a ||
      keys.current.s ||
      keys.current.d

    const pathLength = 50

    if (wasDriving.current && !isDriving) {
      scrollBase.current =
        carRef.current.position.z / -pathLength - scrollOffset
    }

    wasDriving.current = isDriving

    // ======================
    //  SCROLL MODE
    // ======================
    if (!isDriving) {
      // how much scroll changed this frame
      const scrollDelta = scrollOffset - lastScroll.current
      lastScroll.current = scrollOffset

      // speed factor (adjust later)
      const scrollSpeed = 50

      // get forward direction of car
      const forward = new THREE.Vector3(0, 0, -1)
      forward.applyQuaternion(carRef.current.quaternion)

      // move car forward
      carRef.current.position.add(
        forward.multiplyScalar(scrollDelta * scrollSpeed)
      )
    }

    // ======================
    // 🚗 DRIVING MODE
    // ======================
    if (isDriving) {
      const acceleration = 10
      const maxSpeed = 8
      const friction = 5

      // ACCELERATION
      if (keys.current.w) {
        velocity.current += acceleration * delta
      } else if (keys.current.s) {
        velocity.current -= acceleration * delta
      } else {
        // FRICTION
        if (velocity.current > 0) {
          velocity.current -= friction * delta
          if (velocity.current < 0) velocity.current = 0
        } else if (velocity.current < 0) {
          velocity.current += friction * delta
          if (velocity.current > 0) velocity.current = 0
        }
      }

      // CLAMP SPEED
      velocity.current = Math.max(
        -maxSpeed,
        Math.min(maxSpeed, velocity.current)
      )

      // ROTATION (only when moving)
      const turnSpeed = 2

      if (Math.abs(velocity.current) > 0.1) {
        const turnFactor = velocity.current / maxSpeed

        if (keys.current.a)
          carRef.current.rotation.y += turnSpeed * turnFactor * delta

        if (keys.current.d)
          carRef.current.rotation.y -= turnSpeed * turnFactor * delta
      }

      // MOVE FORWARD
      const forward = new THREE.Vector3(0, 0, -1)
      forward.applyQuaternion(carRef.current.quaternion)

      carRef.current.position.add(
        forward.multiplyScalar(velocity.current * delta)
      )
    }

    // ======================
    // 🎥 CAMERA (always runs)
    // ======================
    const cameraOffset = new THREE.Vector3(0, 5, 10)
    cameraOffset.applyQuaternion(carRef.current.quaternion)

    const cameraPosition = carRef.current.position.clone().add(cameraOffset)

    state.camera.position.lerp(cameraPosition, 0.1)

    const lookAtPosition = carRef.current.position.clone()
    lookAtPosition.y += 1

    state.camera.lookAt(lookAtPosition)
  })

  return (
    <mesh ref={carRef} position={[0, 0.5, 0]}>
      <CarModel />
    </mesh>
  )
}