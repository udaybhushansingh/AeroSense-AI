
import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'

const components = {
    fan: {
        name: 'Intake Fan',
        description: 'Draws air into the engine and generates airflow.',
        sensors: 'Fan speed and inlet temperature',
        color: '#cbd5e1'
    },
    compressor: {
        name: 'Compressor',
        description: 'Compresses incoming air before combustion.',
        sensors: 'Compressor pressure and temperature',
        color: '#38bdf8'
    },
    combustion: {
        name: 'Combustion Chamber',
        description: 'Burns the compressed air and fuel mixture.',
        sensors: 'Fuel flow and gas temperature',
        color: '#f59e0b'
    },
    turbine: {
        name: 'Turbine',
        description: 'Extracts energy from hot gases to drive the compressor.',
        sensors: 'Core speed and turbine temperature',
        color: '#a78bfa'
    }
}

function Fan({ radius, z, blades, speed, color, running }) {
    const ref = useRef()

    useFrame((_, delta) => {
        if (ref.current && running) {
            ref.current.rotation.z += delta * speed
        }
    })

    return (
        <group ref={ref} position={[0, 0, z]}>

            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.22, 0.22, 0.3, 32]} />
                <meshStandardMaterial
                    color="#cbd5e1"
                    metalness={0.85}
                    roughness={0.3}
                />
            </mesh>

            {Array.from({ length: blades }, (_, i) => (
                <group
                    key={i}
                    rotation={[0, 0, i * Math.PI * 2 / blades]}
                >
                    <mesh
                        position={[0, radius * 0.6, 0]}
                        rotation={[0.35, 0, -0.3]}
                    >
                        <boxGeometry
                            args={[radius * 0.16, radius * 0.75, 0.07]}
                        />
                        <meshStandardMaterial
                            color={color}
                            metalness={0.8}
                            roughness={0.25}
                        />
                    </mesh>
                </group>
            ))}
        </group>
    )
}

function Ring({ radius, z, color }) {
    return (
        <mesh position={[0, 0, z]}>
            <torusGeometry args={[radius, 0.065, 16, 64]} />
            <meshStandardMaterial
                color={color}
                metalness={0.8}
                roughness={0.25}
            />
        </mesh>
    )
}

function Hotspot({ position, label, color, onClick }) {
    return (
        <group position={position}>

            <mesh>
                <sphereGeometry args={[0.07, 16, 16]} />
                <meshBasicMaterial color={color} />
            </mesh>

            <Html center>
                <button
                    onClick={onClick}
                    style={{
                        color,
                        background: '#0a1422ee',
                        border: `1px solid ${color}`,
                        fontSize: '10px',
                        padding: '6px 10px',
                        whiteSpace: 'nowrap',
                        borderRadius: '5px'
                    }}
                >
                    ⊕ {label}
                </button>
            </Html>

        </group>
    )
}

export default function Engine({ isAnomaly = false }) {

    const [running, setRunning] = useState(true)
    const [showLabels, setShowLabels] = useState(true)
    const [showHousing, setShowHousing] = useState(true)
    const [selected, setSelected] = useState(null)

    const statusColor = isAnomaly ? '#ff304f' : '#22c55e'
    const ringRef = useRef()

    useFrame(({ clock }) => {
        if (ringRef.current) {
            ringRef.current.material.emissiveIntensity =
                isAnomaly
                    ? 1.5 + Math.sin(clock.elapsedTime * 5)
                    : 1
        }
    })

    return (
        <group>

            {/* Transparent engine housing */}

            {showHousing && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry
                        args={[1.5, 1.5, 4.6, 64, 1, true]}
                    />
                    <meshStandardMaterial
                        color="#94a3b8"
                        transparent
                        opacity={0.12}
                        side={2}
                        depthWrite={false}
                        metalness={0.6}
                        roughness={0.3}
                    />
                </mesh>
            )}

            {/* Structural rings */}

            {[-2.3, -1.4, -0.5, 0.5, 1.4, 2.3].map(z => (
                <Ring
                    key={z}
                    radius={1.5}
                    z={z}
                    color="#64748b"
                />
            ))}

            {/* Central shaft */}

            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.15, 0.15, 4.5, 32]} />
                <meshStandardMaterial
                    color="#cbd5e1"
                    metalness={0.9}
                    roughness={0.2}
                />
            </mesh>

            {/* Intake fan */}

            <Fan
                radius={1.4}
                z={2.05}
                blades={28}
                speed={2}
                color="#cbd5e1"
                running={running}
            />

            {/* Compressor stages */}

            <Fan
                radius={1.25}
                z={1.3}
                blades={24}
                speed={3}
                color="#38bdf8"
                running={running}
            />

            <Fan
                radius={1.05}
                z={0.65}
                blades={22}
                speed={3}
                color="#60a5fa"
                running={running}
            />

            <Fan
                radius={0.9}
                z={0.05}
                blades={20}
                speed={3}
                color="#94a3b8"
                running={running}
            />

            {/* Combustion chamber */}

            <mesh
                position={[0, 0, -0.65]}
                rotation={[Math.PI / 2, 0, 0]}
            >
                <cylinderGeometry args={[0.85, 0.85, 0.8, 48]} />
                <meshStandardMaterial
                    color="#f59e0b"
                    emissive="#f97316"
                    emissiveIntensity={running ? 0.8 : 0.1}
                    metalness={0.6}
                    roughness={0.3}
                />
            </mesh>

            {/* Turbine stages */}

            <Fan
                radius={0.95}
                z={-1.3}
                blades={20}
                speed={4}
                color="#a78bfa"
                running={running}
            />

            <Fan
                radius={1.15}
                z={-1.95}
                blades={24}
                speed={4}
                color="#94a3b8"
                running={running}
            />

            {/* Intake cone */}

            <mesh
                position={[0, 0, 2.35]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <coneGeometry args={[0.32, 0.7, 48]} />
                <meshStandardMaterial
                    color="#e2e8f0"
                    metalness={0.8}
                    roughness={0.25}
                />
            </mesh>

            {/* Anomaly indicator */}

            <mesh ref={ringRef} position={[0, 0, 2.4]}>
                <torusGeometry args={[1.53, 0.035, 16, 80]} />
                <meshStandardMaterial
                    color={statusColor}
                    emissive={statusColor}
                    emissiveIntensity={1}
                />
            </mesh>

            {/* Interactive component hotspots */}

            {showLabels && (
                <>
                    <Hotspot
                        position={[0, 1.7, 2.1]}
                        label="FAN"
                        color="#cbd5e1"
                        onClick={() => setSelected('fan')}
                    />

                    <Hotspot
                        position={[0, 2.1, 0.8]}
                        label="COMPRESSOR"
                        color="#38bdf8"
                        onClick={() => setSelected('compressor')}
                    />

                    <Hotspot
                        position={[0, 1.5, -0.65]}
                        label="COMBUSTION"
                        color="#f59e0b"
                        onClick={() => setSelected('combustion')}
                    />

                    <Hotspot
                        position={[0, 2.1, -1.9]}
                        label="TURBINE"
                        color="#a78bfa"
                        onClick={() => setSelected('turbine')}
                    />
                </>
            )}

            <gridHelper
                args={[10, 20, '#334155', '#1e293b']}
                position={[0, -1.8, 0]}
            />

            {/* Engine control overlay */}

            <Html fullscreen style={{ pointerEvents: 'none' }}>

                <div style={{
                    position: 'absolute',
                    top: '40px',
                    right: '15px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                    pointerEvents: 'auto'
                }}>

                    <button onClick={() => setRunning(!running)}>
                        {running ? 'Ⅱ Pause Animation' : '▶ Resume Animation'}
                    </button>

                    <button onClick={() => setShowHousing(!showHousing)}>
                        {showHousing ? 'Hide Housing' : 'Show Housing'}
                    </button>

                    <button onClick={() => setShowLabels(!showLabels)}>
                        {showLabels ? 'Hide Labels' : 'Show Labels'}
                    </button>

                </div>

                {selected && (
                    <div style={{
                        position: 'absolute',
                        bottom: '40px',
                        left: '15px',
                        width: '240px',
                        padding: '15px',
                        background: '#0a1422f5',
                        border: `1px solid ${components[selected].color}`,
                        borderRadius: '8px',
                        pointerEvents: 'auto'
                    }}>

                        <button
                            onClick={() => setSelected(null)}
                            style={{ float: 'right', padding: '3px 8px' }}
                        >
                            ×
                        </button>

                        <div style={{
                            fontSize: '9px',
                            letterSpacing: '2px',
                            color: '#94a3b8'
                        }}>
                            COMPONENT INSPECTION
                        </div>

                        <h3 style={{
                            color: components[selected].color,
                            fontSize: '16px',
                            margin: '12px 0'
                        }}>
                            {components[selected].name}
                        </h3>

                        <p style={{ fontSize: '11px' }}>
                            {components[selected].description}
                        </p>

                        <p style={{ fontSize: '11px', color: '#38bdf8' }}>
                            Related parameters:
                            {' '}{components[selected].sensors}
                        </p>

                        <p style={{ fontSize: '10px' }}>
                            Schematic component information.
                            Not a localized fault diagnosis.
                        </p>

                    </div>
                )}

            </Html>

        </group>
    )
}
