
import { Suspense, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, Center, Resize, Html } from '@react-three/drei'

function EngineHotspot({ position, label, color, onInspect }) {
    return (
        <group position={position}>

            <mesh>
                <sphereGeometry args={[0.12, 24, 24]} />
                <meshBasicMaterial color={color} />
            </mesh>

            <Html center>
                <button
                    onClick={e => {
                        e.stopPropagation()
                        onInspect?.()
                    }}
                    style={{
                        background: '#0a1422ed',
                        border: `1px solid ${color}`,
                        color: color,
                        borderRadius: '6px',
                        padding: '8px 12px',
                        whiteSpace: 'nowrap',
                        fontSize: '10px',
                        boxShadow: `0 0 12px ${color}44`,
                        cursor: 'pointer'
                    }}
                >
                    ⊕ {label}
                </button>
            </Html>

        </group>
    )
}

function FighterModel({ rotating, color, onInspect }) {
    const { scene } = useGLTF('/fighter.glb')
    const modelRef = useRef()

    useFrame((_, delta) => {
        if (modelRef.current && rotating) {
            modelRef.current.rotation.y += delta * 0.25
        }
    })

    return (
        <group ref={modelRef}>

            <Resize scale={12}>
                <Center>
                    <primitive object={scene} />
                </Center>
            </Resize>

            <EngineHotspot
                position={[1.2, 1.2, 3.2]}
                label="ENGINE INSPECTION"
                color={color}
                onInspect={onInspect}
            />

        </group>
    )
}

export default function Aircraft({
                                     isAnomaly = false,
                                     onInspect
                                 }) {
    const [rotating, setRotating] = useState(true)
    const ringRef = useRef()

    const color = isAnomaly ? '#ff304f' : '#22c55e'

    useFrame(({ clock }) => {
        if (ringRef.current) {
            ringRef.current.material.opacity = isAnomaly
                ? 0.5 + Math.sin(clock.elapsedTime * 5) * 0.4
                : 0.8
        }
    })

    return (
        <group>

            <Suspense fallback={
                           <Html center>
                              <div style={{ color: '#38bdf8' }}>
                                  INITIALIZING AIRCRAFT...
                              </div>
                          </Html>
                      }>

                <FighterModel
                    rotating={rotating}
                    color={color}
                    onInspect={onInspect}
                />

            </Suspense>

            <mesh
                ref={ringRef}
                position={[0, -2.5, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <ringGeometry args={[5.8, 5.87, 128]} />
                <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={0.8}
                />
            </mesh>

            <mesh
                position={[0, -2.51, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <ringGeometry args={[6.1, 6.12, 128]} />
                <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={0.3}
                />
            </mesh>

            <gridHelper
                args={[20, 40, '#334155', '#1e293b']}
                position={[0, -2.55, 0]}
            />

            <directionalLight
                position={[0, 10, 5]}
                intensity={1.5}
            />

            <directionalLight
                position={[-8, 4, -5]}
                color="#8bbcff"
                intensity={1.2}
            />

            <pointLight
                position={[0, -1.5, 0]}
                color={color}
                intensity={4}
                distance={8}
            />

            <Html fullscreen style={{ pointerEvents: 'none' }}>

                <div style={{
                    position: 'absolute',
                    top: '40px',
                    right: '15px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    pointerEvents: 'auto'
                }}>

                    <button onClick={() => setRotating(!rotating)}>
                        {rotating ? 'Ⅱ Stop Rotation' : '↻ Auto Rotate'}
                    </button>

                    <button onClick={() => onInspect?.()}>
                        Inspect Engine
                    </button>

                    <div style={{
                        color: color,
                        background: '#0a1422',
                        border: `1px solid ${color}`,
                        borderRadius: '5px',
                        padding: '10px',
                        fontSize: '10px',
                        textAlign: 'center',
                        letterSpacing: '1px'
                    }}>
                        {isAnomaly ? '⚠ ANOMALY' : '● NORMAL'}
                    </div>

                </div>

            </Html>

        </group>
    )
}

useGLTF.preload('/fighter.glb')
