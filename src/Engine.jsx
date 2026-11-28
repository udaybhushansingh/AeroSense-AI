import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'


const components = [
    {
        name: 'Air Intake',
        x: -5.4,
        description: 'Directs incoming air into the engine.',
        sensors: []
    },
    {
        name: 'Fan',
        x: -4.5,
        description: 'Accelerates incoming air through the engine.',
        sensors: [
            ['sensor_8', 'Physical fan speed', 'rpm']
        ]
    },
    {
        name: 'LP Compressor',
        x: -3.3,
        description: 'Performs initial compression of incoming air.',
        sensors: [
            ['sensor_2', 'Outlet temperature', '°R']
        ]
    },
    {
        name: 'HP Compressor',
        x: -1.8,
        description: 'Compresses air before combustion.',
        sensors: [
            ['sensor_3', 'Outlet temperature', '°R'],
            ['sensor_7', 'Outlet pressure', 'psia'],
            ['sensor_11', 'Static outlet pressure', 'psia']
        ]
    },
    {
        name: 'Combustion Chamber',
        x: 0,
        description: 'Burns fuel with compressed air.',
        sensors: []
    },
    {
        name: 'HP Turbine',
        x: 1.3,
        description: 'Extracts energy to drive the compressor.',
        sensors: [
            ['sensor_20', 'Coolant bleed', 'lbm/s']
        ]
    },
    {
        name: 'LP Turbine',
        x: 2.3,
        description: 'Extracts energy to drive the fan system.',
        sensors: [
            ['sensor_4', 'Outlet temperature', '°R'],
            ['sensor_21', 'Coolant bleed', 'lbm/s']
        ]
    },
    {
        name: 'Afterburner',
        x: 3.7,
        description: 'Provides additional thrust.',
        sensors: []
    },
    {
        name: 'Exhaust Nozzle',
        x: 5.2,
        description: 'Directs exhaust gases.',
        sensors: []
    },
    {
        name: 'Engine Shaft',
        x: 0.5,
        description: 'Transfers rotational energy.',
        sensors: [
            ['sensor_9', 'Physical core speed', 'rpm']
        ]
    },
    {
        name: 'Bypass Duct',
        x: -2.5,
        description: 'Carries bypass airflow.',
        sensors: [
            ['sensor_15', 'Bypass ratio', '']
        ]
    },
    {
        name: 'Outer Casing',
        x: 2.8,
        description: 'Encloses internal engine components.',
        sensors: []
    }
]
function MetalCylinder({
                           x, length, radius, color = '#75818d',
                           opacity = 1, open = false
                       }) {
    return (
        <mesh
            position={[x, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
        >
            <cylinderGeometry
                args={[radius, radius, length, 64, 1, open]}
            />
            <meshStandardMaterial
                color={color}
                metalness={0.85}
                roughness={0.3}
                transparent={opacity < 1}
                opacity={opacity}
                side={2}
                depthWrite={opacity === 1}
            />
        </mesh>
    )
}

function Rotor({ x, radius, running, speed, count = 24 }) {
    const ref = useRef()

    useFrame((_, delta) => {
        if (running && ref.current) {
            ref.current.rotation.x += delta * speed
        }
    })

    return (
        <group ref={ref} position={[x, 0, 0]}>
            <MetalCylinder
                x={0}
                length={0.25}
                radius={radius * 0.32}
            />

            {Array.from({ length: count }, (_, i) => (
                <group
                    key={i}
                    rotation={[i * Math.PI * 2 / count, 0, 0]}
                >
                    <mesh
                        position={[0, radius * 0.62, 0]}
                        rotation={[0, 0.35, 0.12]}
                    >
                        <boxGeometry
                            args={[0.25, radius * 0.72, 0.12]}
                        />
                        <meshStandardMaterial
                            color="#aeb9c4"
                            metalness={0.9}
                            roughness={0.25}
                        />
                    </mesh>
                </group>
            ))}
        </group>
    )
}

function Ring({ x, radius, color = '#8495a6' }) {
    return (
        <mesh
            position={[x, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
        >
            <torusGeometry args={[radius, 0.055, 12, 64]} />
            <meshStandardMaterial
                color={color}
                metalness={0.8}
                roughness={0.3}
            />
        </mesh>
    )
}

export default function Engine({ isAnomaly, current }) {
    const [running, setRunning] = useState(true)
    const engineRef = useRef()
    const [rotating, setRotating] = useState(true)

    useFrame((_, delta) => {
        if (rotating && engineRef.current) {
            engineRef.current.rotation.y += delta * 0.25
        }
    })
    const [labels, setLabels] = useState(true)
    const [mode, setMode] = useState('cutaway')
    const [selected, setSelected] = useState(null)

    const spread = mode === 'exploded' ? 1.35 : 1
    const status = isAnomaly ? '#ef4444' : '#22c55e'

    const buttonStyle = {
        background: '#101e30',
        color: '#e2e8f0',
        border: '1px solid #38516a',
        padding: '8px 12px',
        borderRadius: '5px',
        cursor: 'pointer',
        fontSize: '11px'
    }

    return (
        <group
            ref={engineRef}
            scale={mode === 'exploded' ? 0.65 : 0.78}
        >

            {/* ENGINE SHAFT */}

            <MetalCylinder
                x={0}
                length={10.5 * spread}
                radius={0.16}
                color="#b8c4ce"
            />

            {/* AIR INTAKE */}

            <MetalCylinder
                x={-5.4 * spread}
                length={0.7}
                radius={1.4}
                open
            />

            <Ring x={-5.75 * spread} radius={1.4} />

            {/* FAN */}

            <Rotor
                x={-4.5 * spread}
                radius={1.3}
                running={running}
                speed={2}
                count={24}
            />

            {/* LOW PRESSURE COMPRESSOR */}

            {Array.from({ length: 4 }, (_, i) => (
                <Rotor
                    key={i}
                    x={(-3.8 + i * 0.35) * spread}
                    radius={1.15 - i * 0.06}
                    running={running}
                    speed={3}
                />
            ))}

            {/* HIGH PRESSURE COMPRESSOR */}

            {Array.from({ length: 6 }, (_, i) => (
                <Rotor
                    key={i}
                    x={(-2.3 + i * 0.27) * spread}
                    radius={0.85 - i * 0.025}
                    running={running}
                    speed={5}
                    count={32}
                />
            ))}

            {/* COMBUSTION CHAMBER */}

            <MetalCylinder
                x={0}
                length={1.2}
                radius={0.85}
                color="#a66d36"
                open
                opacity={0.65}
            />

            {Array.from({ length: 8 }, (_, i) => (
                <Ring
                    key={i}
                    x={(-0.55 + i * 0.15) * spread}
                    radius={0.88}
                    color="#c38b52"
                />
            ))}

            {/* HIGH PRESSURE TURBINE */}

            {Array.from({ length: 3 }, (_, i) => (
                <Rotor
                    key={i}
                    x={(1 + i * 0.3) * spread}
                    radius={0.8}
                    running={running}
                    speed={5}
                />
            ))}

            {/* LOW PRESSURE TURBINE */}

            {Array.from({ length: 3 }, (_, i) => (
                <Rotor
                    key={i}
                    x={(2 + i * 0.3) * spread}
                    radius={0.95}
                    running={running}
                    speed={2}
                />
            ))}

            {/* AFTERBURNER */}

            <MetalCylinder
                x={3.7 * spread}
                length={1.8}
                radius={1.05}
                color="#75675b"
                open
                opacity={0.55}
            />

            {Array.from({ length: 6 }, (_, i) => (
                <Ring
                    key={i}
                    x={(2.9 + i * 0.3) * spread}
                    radius={1.08}
                />
            ))}

            {/* EXHAUST NOZZLE */}

            {Array.from({ length: 18 }, (_, i) => (
                <group
                    key={i}
                    position={[5.2 * spread, 0, 0]}
                    rotation={[i * Math.PI * 2 / 18, 0, 0]}
                >
                    <mesh
                        position={[0, 0.95, 0]}
                        rotation={[0, 0, -0.18]}
                    >
                        <boxGeometry args={[1.2, 0.12, 0.34]} />
                        <meshStandardMaterial
                            color="#68737d"
                            metalness={0.9}
                            roughness={0.3}
                        />
                    </mesh>
                </group>
            ))}

            {/* BYPASS DUCT */}

            <MetalCylinder
                x={-2.5 * spread}
                length={4}
                radius={1.32}
                color="#72869b"
                opacity={0.1}
                open
            />

            {/* OUTER CASING */}

            {mode !== 'exploded' && (
                <MetalCylinder
                    x={0}
                    length={10.5}
                    radius={1.48}
                    opacity={mode === 'exterior' ? 1 : 0.12}
                    open
                />
            )}

            {/* STRUCTURAL RINGS */}

            {Array.from({ length: 10 }, (_, i) => (
                <Ring
                    key={i}
                    x={(-5 + i * 1.1) * spread}
                    radius={1.48}
                />
            ))}

            {/* ENGINE STATUS */}

            <Ring
                x={-5.8 * spread}
                radius={1.52}
                color={status}
            />
            {/* COMPONENT CONNECTING LINES */}

            {labels && components.map((part, i) => (
                <Line
                    key={`line-${i}`}
                    points={[
                        [part.x * spread, 0, 0],
                        [part.x * spread, i % 2 === 0 ? 1.5 : -1.5, 0],
                        [part.x * spread, i % 2 === 0 ? 2 : -1.9, 0]
                    ]}
                    color="#22d3ee"
                    lineWidth={1}
                    transparent
                    opacity={0.65}
                />
            ))}

            {/* COMPONENT LABELS */}

            {labels && components.map((part, i) => (
                <Html
                    key={part.name}
                    position={[
                        part.x * spread,
                        i === 10 ? 2.9 : i === 9 || i === 11 ? -2.8 : i % 2 === 0 ? 2 : -1.9,
                        0
                    ]}
                    center
                >
                    <button
                        onClick={() => setSelected(part)}
                        style={{
                            ...buttonStyle,
                            whiteSpace: 'nowrap',
                            borderColor: '#22d3ee',
                            color: '#67e8f9',
                            padding: '5px 8px'
                        }}
                    >
                        {String(i + 1).padStart(2, '0')}.
                        {' '}{part.name}
                    </button>
                </Html>
            ))}

            {/* CONTROL PANEL */}

            <Html fullscreen style={{ pointerEvents: 'none' }}>
                <div style={{
                    position: 'absolute',
                    bottom: 35,
                    left: 12,
                    right: 12,
                    display: 'flex',
                    gap: 6,
                    flexWrap: 'wrap',
                    pointerEvents: 'auto'
                }}>

                    {['exterior', 'cutaway', 'exploded'].map(view => (
                        <button
                            key={view}
                            style={{
                                ...buttonStyle,
                                borderColor: mode === view
                                    ? '#22d3ee' : '#38516a'
                            }}
                            onClick={() => setMode(view)}
                        >
                            {view.toUpperCase()}
                        </button>
                    ))}

                    <button
                        style={buttonStyle}
                        onClick={() => setRunning(!running)}
                    >
                        {running ? 'Pause' : 'Animate'}
                    </button>


                    <button
                        style={buttonStyle}
                        onClick={() => setRotating(!rotating)}
                    >
                        {rotating ? 'Stop Rotation' : 'Rotate 360°'}
                    </button>

                    <button
                        style={buttonStyle}
                        onClick={() => setLabels(!labels)}
                    >
                        {labels ? 'Hide Labels' : 'Show Labels'}
                    </button>


                </div>

                {selected && (
                    <div style={{
                        position: 'absolute',
                        top: 55,
                        right: 12,
                        background: '#101e30',
                        border: '1px solid #22d3ee',
                        borderRadius: 8,
                        padding: 15,
                        color: 'white',
                        pointerEvents: 'auto'
                    }}>
                        <strong style={{ color: '#67e8f9' }}>
                            {selected.name}
                        </strong>

                        <p style={{
                            fontSize: 12,
                            color: '#cbd5e1',
                            maxWidth: 230
                        }}>
                            {selected.description}
                        </p>

                        <div style={{
                            borderTop: '1px solid #38516a',
                            paddingTop: 10,
                            marginBottom: 10
                        }}>
                            <p style={{
                                color: '#67e8f9',
                                fontSize: 10
                            }}>
                                LIVE DATASET TELEMETRY
                            </p>

                            {selected.sensors.length === 0 ? (
                                <p style={{
                                    color: '#94a3b8',
                                    fontSize: 12
                                }}>
                                    Not directly monitored by dataset
                                </p>
                            ) : (
                                selected.sensors.map(([key, label, unit]) => (
                                    <div key={key} style={{ marginBottom: 12 }}>
                                        <div style={{
                                            fontSize: 11,
                                            color: '#94a3b8'
                                        }}>
                                            {label}
                                        </div>

                                        <strong style={{
                                            fontSize: 18,
                                            color: '#e2e8f0'
                                        }}>
                                            {current?.[key] != null
                                                ? Number(current[key]).toFixed(2)
                                                : 'N/A'} {unit}
                                        </strong>
                                    </div>
                                ))
                            )}

                            <div style={{
                                color: isAnomaly ? '#ef4444' : '#22c55e',
                                fontSize: 11
                            }}>
                                Engine status: {isAnomaly ? 'ANOMALY' : 'NORMAL'}
                            </div>
                        </div>

                        <p style={{ fontSize: 11, color: '#94a3b8' }}>
                            AL-41F1-inspired component
                        </p>

                        <button
                            style={buttonStyle}
                            onClick={() => setSelected(null)}
                        >
                            Close
                        </button>
                    </div>
                )}
            </Html>

            <gridHelper
                args={[24, 24, '#28445e', '#172b40']}
                position={[0, -2.5, 0]}
            />

        </group>
    )
}