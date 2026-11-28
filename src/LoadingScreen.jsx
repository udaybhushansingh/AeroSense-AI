import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Center, Resize } from '@react-three/drei'
import './LoadingScreen.css'

function Fighter() {
  const ref = useRef()
  const { scene } = useGLTF('/fighter.glb')

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.5
    }
  })

  return (
    <group ref={ref}>
      <Resize scale={5}>
        <Center>
          <primitive object={scene.clone()} />
        </Center>
      </Resize>
    </group>
  )
}

export default function LoadingScreen({ ready = false }) {
  return (
    <div className="boot-screen">

      <div className="boot-grid" />

      <div className="boot-top">
        <span>AEROSENSE / INITIALIZATION</span>
        <span>SYS — 01</span>
      </div>

      <div className="boot-content">

        <div className="boot-aircraft">

          <Canvas
            camera={{
              position: [5, 4, 6],
              fov: 40
            }}
            dpr={[1, 1.5]}
          >
            <ambientLight
              color="#14532d"
              intensity={1.5}
            />

            <directionalLight
              position={[5, 5, 5]}
              color="#22ff66"
              intensity={4}
            />

            <directionalLight
              position={[-5, 2, -5]}
              color="#00ff88"
              intensity={3}
            />

            <Suspense fallback={null}>
              <Fighter />
            </Suspense>

          </Canvas>

          <div className="boot-scan" />

          <div className="boot-aircraft-label">
            SU-57 FELON / AIRFRAME VISUALIZATION
          </div>

        </div>

        <h1>AEROSENSE</h1>

        <div className="boot-subtitle">
          AIRCRAFT INTELLIGENCE SYSTEM
        </div>

        <div className="boot-terminal">
          <div>[ SYSTEM ] Initializing interface</div>
          <div>
            [ DATA ] {ready
              ? 'Telemetry dataset ready'
              : 'Loading telemetry dataset...'}
          </div>
          <div>[ AI ] Preparing analytics interface</div>
          <div>[ 3D ] Preparing aircraft visualization</div>
        </div>

        <div className="boot-progress">
          <div className="boot-progress-fill" />
        </div>

        <div className="boot-status">
          <span>SYSTEM INITIALIZATION</span>
          <span>V1.0</span>
        </div>

      </div>

      <div className="boot-footer">
        AI-POWERED AIRCRAFT ANOMALY DETECTION
      </div>

    </div>
  )
}

useGLTF.preload('/fighter.glb')