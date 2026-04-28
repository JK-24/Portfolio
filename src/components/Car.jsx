import { useRef, useEffect } from "react"
import { useFrame } from "@react-three/fiber"
import { useGLTF, useScroll } from "@react-three/drei"
import { RigidBody } from "@react-three/rapier"
import * as THREE from "three"

// 🚗 Model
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

  const scrollBase = useRef(0)
  const wasDriving = useRef(false)

  const carHeight = useRef(0)

  // 🌍 Raycasting
  const raycaster = useRef(new THREE.Raycaster())
  const down = new THREE.Vector3(0, -1, 0)

  const keys = useRef({
    w: false,
    a: false,
    s: false,
    d: false,
  })

  // ======================
  // 🎮 Keyboard Controls
  // ======================
  useEffect(() => {
    const downHandler = (e) => (keys.current[e.key.toLowerCase()] = true)
    const upHandler = (e) => (keys.current[e.key.toLowerCase()] = false)

    window.addEventListener("keydown", downHandler)
    window.addEventListener("keyup", upHandler)

    return () => {
      window.removeEventListener("keydown", downHandler)
      window.removeEventListener("keyup", upHandler)
    }
  }, [])

  // ======================
  // 📏 Compute Car Height
  // ======================
  useEffect(() => {
    if (!carRef.current) return

    const box = new THREE.Box3().setFromObject(carRef.current)
    const size = new THREE.Vector3()

    box.getSize(size)

    carHeight.current = size.y / 2

    console.log("🚗 Car half height:", carHeight.current)
  }, [])

  // ======================
  // 🔄 Frame Loop
  // ======================
  useFrame((state, delta) => {
    if (!carRef.current) return

    const scrollOffset = scroll.offset

    const isDriving =
      keys.current.w ||
      keys.current.a ||
      keys.current.s ||
      keys.current.d

    const pathLength = 50

    // Sync scroll mode
    if (wasDriving.current && !isDriving) {
      scrollBase.current =
        carRef.current.position.z / -pathLength - scrollOffset
    }

    wasDriving.current = isDriving

    // ======================
    // 🚗 SCROLL MODE
    // ======================
    if (!isDriving) {
      const scrollDelta = scrollOffset - lastScroll.current
      lastScroll.current = scrollOffset

      const scrollSpeed = 50

      const forward = new THREE.Vector3(0, 0, -1)
      forward.applyQuaternion(carRef.current.quaternion)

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

      if (keys.current.w) {
        velocity.current += acceleration * delta
      } else if (keys.current.s) {
        velocity.current -= acceleration * delta
      } else {
        if (velocity.current > 0) {
          velocity.current -= friction * delta
          if (velocity.current < 0) velocity.current = 0
        } else if (velocity.current < 0) {
          velocity.current += friction * delta
          if (velocity.current > 0) velocity.current = 0
        }
      }

      velocity.current = Math.max(
        -maxSpeed,
        Math.min(maxSpeed, velocity.current)
      )

      const turnSpeed = 2

      if (Math.abs(velocity.current) > 0.1) {
        const turnFactor = velocity.current / maxSpeed

        if (keys.current.a)
          carRef.current.rotation.y += turnSpeed * turnFactor * delta

        if (keys.current.d)
          carRef.current.rotation.y -= turnSpeed * turnFactor * delta
      }

      const forward = new THREE.Vector3(0, 0, -1)
      forward.applyQuaternion(carRef.current.quaternion)

      carRef.current.position.add(
        forward.multiplyScalar(velocity.current * delta)
      )
    }

    // ======================
    // 🌍 TERRAIN FOLLOW
    // ======================
    const origin = carRef.current.position.clone()
    origin.y += 5

    raycaster.current.set(origin, down)

    const world = state.scene.getObjectByName("WORLD")

    let intersects = []

    if (world) {
      intersects = raycaster.current.intersectObject(world, true)
    }

    for (let hit of intersects) {
      // ignore hits above car (trees etc.)
      if (hit.point.y < carRef.current.position.y + 1) {
        const targetY = hit.point.y + carHeight.current + 0.5

        carRef.current.position.y = THREE.MathUtils.lerp(
          carRef.current.position.y,
          targetY,
          0.15
        )
        break
      }
    }

    // ======================
    // 🎥 CAMERA
    // ======================
    const cameraOffset = new THREE.Vector3(0, 5, 10)
    cameraOffset.applyQuaternion(carRef.current.quaternion)

    const cameraPosition = carRef.current.position
      .clone()
      .add(cameraOffset)

    state.camera.position.lerp(cameraPosition, 0.1)

    const lookAtPosition = carRef.current.position.clone()
    lookAtPosition.y += 1

    state.camera.lookAt(lookAtPosition)
  })

  return (
    <RigidBody colliders="cuboid" position={[0, 3, 0]}>
      <mesh ref={carRef}>
        <CarModel />
      </mesh>
    </RigidBody>
  )
}