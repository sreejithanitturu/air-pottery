import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'

function Wheel({ children, rpm, paused, turnDegrees }) {
  const wheel = useRef(null)
  const spinAngle = useRef(0)

  useFrame((_, delta) => {
    if (!paused) {
      const radiansPerSecond = rpm * (2 * Math.PI) / 60
      spinAngle.current += radiansPerSecond * delta
    }

    wheel.current.rotation.y = spinAngle.current + turnDegrees * Math.PI / 180
  })

  return (
    <group ref={wheel}>
      {children}

      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.2, 96]} />
        <meshStandardMaterial color="#69574b" />
      </mesh>

      <mesh position={[1.28, 0.01, 0]}>
        <boxGeometry args={[0.2, 0.015, 0.045]} />
        <meshStandardMaterial color="#ffe3ab" />
      </mesh>
    </group>
  )
}

export default function PotteryWheel({
  children,
  rpm = 8,
  paused = false,
  turnDegrees = 0,
}) {
  return (
    <Canvas
      camera={{ position: [0, 2.8, 5.5], fov: 38 }}
      onCreated={({ camera }) => camera.lookAt(0, 0.85, 0)}
    >
      <color attach="background" args={['#f3e9dc']} />
      <ambientLight intensity={1.3} />
      <directionalLight position={[3, 5, 4]} intensity={2.3} />

      <Wheel rpm={rpm} paused={paused} turnDegrees={turnDegrees}>
        {children}
      </Wheel>
    </Canvas>
  )
}
