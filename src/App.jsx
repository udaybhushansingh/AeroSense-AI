
import { useState, useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Aircraft from './Aircraft'
import Engine from './Engine'
import './App.css'
import Diagnostics from './Diagnostics'
import Report from './Report'
import Fleet from './Fleet'
import Sidebar from './Sidebar'
import AIModel from './AIModel'
import LoadingScreen from './LoadingScreen.jsx'

const sensors = {
    sensor_2: 'LP compressor outlet temperature',
    sensor_3: 'HP compressor outlet temperature',
    sensor_4: 'LP turbine outlet temperature',
    sensor_7: 'HPC outlet pressure',
    sensor_8: 'Physical fan speed',
    sensor_9: 'Physical core speed',
    sensor_11: 'HPC static pressure',
    sensor_12: 'Fuel flow ratio',
    sensor_15: 'Bypass ratio',
    sensor_17: 'Bleed enthalpy',
    sensor_20: 'HPT coolant bleed',
    sensor_21: 'LPT coolant bleed'
}

function Metric({ label, value, detail, color }) {
    return (
        <div className="metric">
            <div className="metric-label">{label}</div>
            <div className="metric-value" style={{ color }}>
                {value}
            </div>
            <div className="metric-detail">{detail}</div>
        </div>
    )
}

function TelemetryGraph({
                            data,
                            field,
                            currentIndex,
                            color = '#38bdf8',
                            threshold = false
                        }) {
    const width = 600
    const height = 200
    const left = 58
    const right = 18
    const top = 18
    const bottom = 30

    const values = data.map(row => Number(row[field]))

    const low = Math.min(...values, ...(threshold ? [0] : []))
    const high = Math.max(...values, ...(threshold ? [0] : []))
    const padding = (high - low) * 0.08 || 0.01

    const min = low - padding
    const max = high + padding

    const x = i =>
        left + i / Math.max(data.length - 1, 1)
        * (width - left - right)

    const y = value =>
        top + (max - value) / (max - min)
        * (height - top - bottom)

    const points = values.map(
        (value, i) => `${x(i)},${y(value)}`
    ).join(' ')

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className="telemetry-graph"
            role="img"
            aria-label={`Operating cycle graph for ${field}`}
        >
            {Array.from({ length: 5 }, (_, i) => {
                const value = max - (max - min) * i / 4
                const py = y(value)

                return (
                    <g key={i}>
                        <line
                            x1={left}
                            y1={py}
                            x2={width - right}
                            y2={py}
                            stroke="#24364a"
                            strokeDasharray="4 4"
                        />
                        <text
                            x={left - 8}
                            y={py + 4}
                            textAnchor="end"
                            fill="#94a3b8"
                            fontSize="10"
                        >
                            {value.toFixed(3)}
                        </text>
                    </g>
                )
            })}

            {threshold && (
                <line
                    x1={left}
                    y1={y(0)}
                    x2={width - right}
                    y2={y(0)}
                    stroke="#ff4057"
                    strokeDasharray="6 5"
                    strokeWidth="1.5"
                />
            )}

            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="1.8"
                strokeLinejoin="round"
            />

            {data.map((row, i) =>
                row.anomaly === -1 ? (
                    <circle
                        key={i}
                        cx={x(i)}
                        cy={y(values[i])}
                        r="2.3"
                        fill="#ff4057"
                    />
                ) : null
            )}

            <line
                x1={x(currentIndex)}
                y1={top}
                x2={x(currentIndex)}
                y2={height - bottom}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
                opacity="0.7"
            />

            <circle
                cx={x(currentIndex)}
                cy={y(values[currentIndex])}
                r="4.5"
                fill={color}
                stroke="white"
                strokeWidth="1.5"
            />

            <text
                x={left}
                y={height - 10}
                fill="#94a3b8"
                fontSize="11"
            >
                {data[0].cycle}
            </text>

            <text
                x={width / 2}
                y={height - 10}
                fill="#94a3b8"
                fontSize="11"
                textAnchor="middle"
            >
                Operating cycle
            </text>

            <text
                x={width - right}
                y={height - 10}
                fill="#94a3b8"
                fontSize="11"
                textAnchor="end"
            >
                {data[data.length - 1].cycle}
            </text>
        </svg>
    )
}

function App() {
    const [booting, setBooting] = useState(true)

    useEffect(() => {
        const timer = setTimeout(() => {
            setBooting(false)
        }, 4000)

        return () => clearTimeout(timer)
    }, [])
    const [data, setData] = useState([])
    const [engineId, setEngineId] = useState(null)
    const [cycleIndex, setCycleIndex] = useState(0)
    const [view, setView] = useState('aircraft')
    const [activeSection, setActiveSection] = useState('overview')
    const [playing, setPlaying] = useState(false)
    const [sensor, setSensor] = useState('sensor_2')
    const [speed, setSpeed] = useState(300)
    const [error, setError] = useState('')
    const [originalData, setOriginalData] = useState([])
    const [datasetName, setDatasetName] = useState('NASA C-MAPSS FD001')
    const [customDataset, setCustomDataset] = useState(false)
    const [importError, setImportError] = useState('')
    const [analyzing, setAnalyzing] = useState(false)

    useEffect(() => {
        fetch('/aircraft_data.json')
            .then(res => {
                if (!res.ok) {
                    throw new Error('Dataset not found')
                }
                return res.json()
            })
            .then(records => {
                if (!Array.isArray(records) || !records.length) {
                    throw new Error('Dataset is empty')
                }

                setOriginalData(records)
                setData(records)
                setEngineId(records[0].engine_id)
            })
            .catch(err => setError(err.message))
    }, [])

    async function importDataset(event) {
        const file = event.target.files?.[0]

        if (!file || analyzing) return

        setAnalyzing(true)

        try {
            setImportError('')

            let records

            if (file.name.toLowerCase().endsWith('.json')) {

                const text = await file.text()
                records = JSON.parse(text)

            } else {

                const formData = new FormData()
                formData.append('file', file)

                const response = await fetch(
                    `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/analyze`,
                    {
                        method: 'POST',
                        body: formData
                    }
                )

                if (!response.ok) {
                    const error = await response.json()
                    throw new Error(
                        error.detail || 'AI analysis failed'
                    )
                }

                records = await response.json()
            }
            if (!Array.isArray(records) || !records.length) {
                throw new Error('Dataset is empty or invalid')
            }

            const requiredFields = [
                'engine_id',
                'cycle',
                'anomaly',
                'anomaly_score',
                ...Array.from(
                    { length: 21 },
                    (_, i) => `sensor_${i + 1}`
                )
            ]

            const valid = records.every(row =>
                row &&
                requiredFields.every(field =>
                    typeof row[field] === 'number' &&
                    Number.isFinite(row[field])
                ) &&
                Number.isInteger(row.engine_id) &&
                row.engine_id > 0 &&
                Number.isInteger(row.cycle) &&
                row.cycle > 0 &&
                [1, -1].includes(row.anomaly)
            )

            if (!valid) {
                throw new Error(
                    'Invalid NASA sensor data or prediction format'
                )
            }

            const normalized = records.map(row => ({
                ...row,
                RUL: row.RUL ?? row.rul ?? null
            }))

            normalized.sort((a, b) =>
                a.engine_id - b.engine_id ||
                a.cycle - b.cycle
            )

            setPlaying(false)
            setCycleIndex(0)
            setEngineId(normalized[0].engine_id)
            setData(normalized)
            setDatasetName(file.name)
            setCustomDataset(true)
            setView('aircraft')

        } catch (err) {
            setImportError(err.message)
        } finally {
            setAnalyzing(false)
            event.target.value = ''
        }
    }

    function restoreDataset() {
        if (!originalData.length) return

        setPlaying(false)
        setCycleIndex(0)
        setData(originalData)
        setEngineId(originalData[0].engine_id)
        setDatasetName('NASA C-MAPSS FD001')
        setCustomDataset(false)
        setImportError('')
        setView('aircraft')
    }
    const engines = useMemo(() =>
            [...new Set(data.map(row => row.engine_id))]
                .sort((a, b) => a - b),
        [data]
    )

    const engineData = useMemo(() =>
            data.filter(row => row.engine_id === engineId)
                .sort((a, b) => a.cycle - b.cycle),
        [data, engineId]
    )

    useEffect(() => {
        if (!playing || !engineData.length) return

        const timer = setInterval(() => {
            setCycleIndex(previous =>
                previous < engineData.length - 1
                    ? previous + 1
                    : 0
            )
        }, speed)

        return () => clearInterval(timer)
    }, [playing, speed, engineData.length])

    const current = engineData[cycleIndex]

    if (error) {
        return (
            <div className="loading-screen">
                Error: {error}
            </div>
        )
    }

    if (booting || !current) {
        return <LoadingScreen ready={Boolean(current)} />
    }
    function navigateSection(section) {

        setActiveSection(section)

        if (section === 'aircraft') {
            setView('aircraft')
        }

        if (section === 'engine') {
            setView('engine')
        }

        const target =
            section === 'aircraft' || section === 'engine'
                ? 'inspection'
                : section

        document.getElementById(target)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })
    }
    const isAnomaly = current.anomaly === -1
    const statusColor = isAnomaly ? '#ff4057' : '#22c55e'

    const anomalies = engineData.filter(
        row => row.anomaly === -1
    )

    const anomalyRate =
        anomalies.length / engineData.length * 100

    const firstAnomaly = engineData.findIndex(
        row => row.anomaly === -1
    )

    return (
        <main className="dashboard">
            <Sidebar
                activeSection={activeSection}
                onNavigate={navigateSection}
            />

            {/* HEADER */}

            <header className="topbar" id="overview">
                <div className="brand">
                    <div className="brand-symbol">A</div>
                    <div>
                        <div className="brand-name">AEROSENSE</div>
                        <div className="brand-subtitle">
                            AI Aircraft Predictive Maintenance
                        </div>
                    </div>
                </div>

                <div className="header-right">
                    <div id="reports"/>

                    {!customDataset && (
                        <Report
                            engineData={engineData}
                            current={current}
                        />
                    )}

                    <span className="dataset-tag">
        {datasetName}
    </span>

                    <label
                        className="dataset-tag"
                        style={{ cursor: 'pointer' }}
                    >
                        {analyzing ? 'Analyzing Dataset...' : 'Import Dataset'}

                        <input
                            type="file"
                            disabled={analyzing}
                            accept=".json,.txt"
                            onChange={importDataset}
                            style={{ display: 'none' }}
                        />
                    </label>

                    {customDataset && (
                        <button onClick={restoreDataset}>
                            Restore Original
                        </button>
                    )}

                    <span className="replay-tag">
        DATA REPLAY
    </span>
                </div>
            </header>
            {importError && (
                <div className="alert-panel danger">
                    {importError}
                </div>
            )}
            {/* OVERVIEW */}

            <section className="overview">
                <div>
                    <div className="eyebrow">
                        AIRCRAFT MONITORING PLATFORM
                    </div>
                    <h1>Su-57 Felon</h1>
                    <p>
                        AI-powered engine anomaly detection
                        and interactive aircraft inspection.
                    </p>
                </div>

                <div
                    className="status-badge"
                    style={{
                        color: statusColor,
                        borderColor: statusColor
                    }}
                >
          <span
              className="status-dot"
              style={{ background: statusColor }}
          />
                    {isAnomaly ? 'ANOMALY DETECTED' : 'NORMAL'}
                </div>
            </section>

            {/* METRICS */}

            <section className="metrics-grid">

                <Metric
                    label="ENGINE ID"
                    value={String(engineId).padStart(2, '0')}
                    detail="Selected dataset engine"
                    color="#38bdf8"
                />

                <Metric
                    label="OPERATING CYCLE"
                    value={current.cycle}
                    detail={`Of ${engineData.length} records`}
                />

                <Metric
                    label="ANOMALY SCORE"
                    value={current.anomaly_score.toFixed(4)}
                    detail="Isolation Forest decision score"
                    color={statusColor}
                />

                <Metric
                    label="RECORDED RUL"
                    value={current.RUL ?? 'N/A'}
                    detail={
                        current.RUL == null
                            ? 'RUL unavailable'
                            : 'Remaining operating cycles'
                    }
                    color="#fbbf24"
                />

                <Metric
                    label="ANOMALY RATE"
                    value={`${anomalyRate.toFixed(1)}%`}
                    detail="Selected engine lifetime"
                    color="#fb7185"
                />

            </section>

            {/* MAIN INSPECTION AREA */}

            <section className="main-grid" id="inspection">

                <div className="panel aircraft-panel">

                    <div className="panel-header">
                        <div>
                            <div className="eyebrow">3D VISUALIZATION</div>
                            <h2>
                                {view === 'aircraft'
                                    ? 'Aircraft Inspection'
                                    : 'Engine Cutaway'}
                            </h2>
                        </div>

                        <div className="view-buttons">
                            <button
                                className={view === 'aircraft' ? 'active' : ''}
                                onClick={() => setView('aircraft')}
                            >
                                Aircraft
                            </button>

                            <button
                                className={view === 'engine' ? 'active' : ''}
                                onClick={() => setView('engine')}
                            >
                                Engine
                            </button>
                        </div>
                    </div>

                    <div className="engine-view" id="inspection-view">

                        <button
                            style={{
                                position: 'absolute',
                                bottom: '35px',
                                right: '15px',
                                zIndex: 10
                            }}
                            onClick={async () => {
                                try {
                                    if (document.fullscreenElement) {
                                        await document.exitFullscreen()
                                    } else {
                                        await document
                                            .getElementById('inspection-view')
                                            .requestFullscreen()
                                    }
                                } catch (error) {
                                    console.error(error)
                                }
                            }}
                        >
                            ⛶ Full Screen
                        </button>

                        <div className="viewport-label">
                            {view === 'aircraft'
                                ? 'SU-57 / AIRFRAME'
                                : 'AL-41F1 / REPRESENTATIVE MODEL'}
                        </div>

                        <Canvas
                            key={view}
                            dpr={[1, 1.5]}
                            camera={{
                                position: view === 'aircraft'
                                    ? [10, 7, 10]
                                    : [6, 3, 7],
                                fov: 38
                            }}
                        >
                            <color
                                attach="background"
                                args={['#0a1422']}
                            />

                            <ambientLight intensity={1.6} />
                            <hemisphereLight intensity={1.8} />

                            <directionalLight
                                position={[5, 8, 5]}
                                intensity={3}
                            />

                            <directionalLight
                                position={[-5, 3, -5]}
                                intensity={2}
                            />

                            {view === 'aircraft'
                                ? <Aircraft isAnomaly={isAnomaly} />
                                : <Engine
                                    isAnomaly={isAnomaly}
                                    current={current}
                                />
                            }

                            <OrbitControls
                                enableDamping
                                enableZoom
                                enablePan
                                minDistance={3}
                                maxDistance={35}
                            />

                        </Canvas>

                        <div className="viewport-help">
                            Drag to rotate · Scroll to zoom
                        </div>

                    </div>

                </div>

                {/* CONTROL PANEL */}

                <aside className="panel controls-panel">

                    <div className="eyebrow">SYSTEM CONTROL</div>
                    <h2>Engine Monitor</h2>

                    <label>SELECT ENGINE</label>

                    <select
                        value={engineId}
                        onChange={e => {
                            setEngineId(Number(e.target.value))
                            setCycleIndex(0)
                            setPlaying(false)
                        }}
                    >
                        {engines.map(id => (
                            <option key={id} value={id}>
                                Engine {String(id).padStart(2, '0')}
                            </option>
                        ))}
                    </select>

                    <label>OPERATING CYCLE</label>

                    <div className="cycle-number">
                        {current.cycle}
                    </div>

                    <input
                        type="range"
                        min="0"
                        max={engineData.length - 1}
                        value={cycleIndex}
                        onChange={e =>
                            setCycleIndex(Number(e.target.value))
                        }
                    />

                    <div className="range-labels">
                        <span>{engineData[0].cycle}</span>
                        <span>
              {engineData[engineData.length - 1].cycle}
            </span>
                    </div>

                    <div className="playback-buttons">
                        <button
                            className="primary-button"
                            onClick={() => setPlaying(!playing)}
                        >
                            {playing ? 'Ⅱ Pause' : '▶ Play'}
                        </button>

                        <button onClick={() => {
                            setPlaying(false)
                            setCycleIndex(0)
                        }}>
                            Reset
                        </button>
                    </div>

                    <label>PLAYBACK SPEED</label>

                    <select
                        value={speed}
                        onChange={e => setSpeed(Number(e.target.value))}
                    >
                        <option value={600}>0.5x Speed</option>
                        <option value={300}>1x Speed</option>
                        <option value={150}>2x Speed</option>
                        <option value={75}>4x Speed</option>
                    </select>

                    <div
                        className={`alert-panel ${
                            isAnomaly ? 'danger' : 'normal'
                        }`}
                    >
                        <strong>
                            {isAnomaly
                                ? '⚠ ABNORMAL OBSERVATION'
                                : '● NORMAL OBSERVATION'}
                        </strong>

                        <p>
                            {isAnomaly
                                ? 'Isolation Forest has flagged this operating cycle as unusual.'
                                : 'This operating cycle is within the learned normal region.'}
                        </p>
                    </div>

                    <button
                        className="anomaly-button"
                        disabled={firstAnomaly === -1}
                        onClick={() => {
                            setPlaying(false)
                            setCycleIndex(firstAnomaly)
                        }}
                    >
                        Jump to First Anomaly
                    </button>

                    <div className="control-footer">
                        {anomalies.length} flagged observations
                        in {engineData.length} records
                    </div>

                </aside>

            </section>

            {/* GRAPHS */}

            <section className="graphs-grid" id="telemetry">

                <div className="panel graph-panel">
                    <div className="panel-header">
                        <div>
                            <div className="eyebrow">SENSOR ANALYTICS</div>
                            <h2>Engine Telemetry</h2>
                        </div>

                        <select
                            value={sensor}
                            onChange={e => setSensor(e.target.value)}
                        >
                            {Object.entries(sensors).map(([key, name]) => (
                                <option key={key} value={key}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="graph-reading">
                        {Number(current[sensor]).toFixed(3)}
                    </div>

                    <TelemetryGraph
                        data={engineData}
                        field={sensor}
                        currentIndex={cycleIndex}
                    />

                    <div className="graph-legend">
                        <span>● Sensor reading</span>
                        <span className="red-text">● Flagged anomaly</span>
                    </div>
                </div>

                <div className="panel graph-panel">

                    <div className="eyebrow">PREDICTIVE ANALYTICS</div>
                    <h2>Anomaly Decision Score</h2>

                    <div
                        className="graph-reading"
                        style={{ color: statusColor }}
                    >
                        {current.anomaly_score.toFixed(4)}
                    </div>

                    <TelemetryGraph
                        data={engineData}
                        field="anomaly_score"
                        currentIndex={cycleIndex}
                        color="#a78bfa"
                        threshold
                    />

                    <div className="graph-legend">
                        <span>● Decision score</span>
                        <span className="red-text">--- Zero threshold</span>
                    </div>

                </div>

            </section>
            <div id="fleet"/>
            <Fleet
                data={data}
                engineId={engineId}
                onSelectEngine={id => {
                    setPlaying(false)
                    setEngineId(id)
                    setCycleIndex(0)
                    setView('aircraft')

                    window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    })
                }}
            />
            <div id="diagnostics"/>
            <Diagnostics
                engineData={engineData}
                current={current}
                onSelectCycle={index => {
                    setPlaying(false)
                    setCycleIndex(index)
                    setView('engine')
                    window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    })
                }}
            />

            {/* SENSOR TABLE */}

            <section className="panel sensor-panel">
                <div className="eyebrow">OPERATING PARAMETERS</div>
                <h2>Engine Sensor Readings</h2>

                <div className="sensor-grid">
                    {Object.entries(sensors).map(([key, name]) => (
                        <div className="sensor-card" key={key}>
                            <div className="sensor-id">
                                {key.replace('_', ' ').toUpperCase()}
                            </div>
                            <div className="sensor-name">{name}</div>
                            <div className="sensor-value">
                                {Number(current[key]).toFixed(3)}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* PROJECT INFORMATION */}

            {!customDataset ? (
                <AIModel />
            ) : (
                <section className="panel" id="model">
                    <div className="eyebrow">
                        CUSTOM MODEL ANALYSIS
                    </div>

                    <h2>Isolation Forest</h2>

                    <p>
                        Dataset: {datasetName}
                    </p>

                    <p>
                        Total observations: {data.length}
                    </p>

                    <p>
                        Detected anomalies: {
                        data.filter(row => row.anomaly === -1).length
                    }
                    </p>

                    <p>
                        Evaluation metrics are unavailable without
                        suitable reference labels.
                    </p>
                </section>
            )}
            <section className="panel project-info">
                <div>
                    <div className="eyebrow">MODEL INFORMATION</div>
                    <h2>Applied Predictive Analysis</h2>
                    <p>
                        Isolation Forest detects unusual engine
                        operating conditions using NASA C-MAPSS
                        simulated turbofan sensor data.
                    </p>
                </div>

                <div className="info-tags">
                    <span>Isolation Forest</span>
                    <span>
    {customDataset
        ? 'Numerical Sensor Features'
        : 'Time-Series Features'}
</span>
                    <span>StandardScaler</span>
                    <span>React + Three.js</span>
                </div>

                <p className="disclaimer">
                    Academic demonstration using recorded simulated
                    turbofan data. The Su-57 is a visualization
                    platform, not the source of the telemetry.
                    Recorded RUL is calculated from dataset lifespan.
                    Anomaly flags are model outputs, not confirmed
                    mechanical faults.
                </p>

            </section>

            <footer>
                <div>
                    AEROSENSE · AI Aircraft Anomaly Detection
                </div>

                <div>
                    3D aircraft: Sukhoi Su-57 "Felon" by{' '}
                    <a
                        href="https://sketchfab.com/3d-models/sukhoi-su-57-felon-09d546b4355c4fa6882ca46e05069bee"
                        target="_blank"
                        rel="noreferrer"
                    >
                        andertan
                    </a>
                    {' · '}
                    <a
                        href="https://creativecommons.org/licenses/by/4.0/"
                        target="_blank"
                        rel="noreferrer"
                    >
                        CC Attribution
                    </a>
                </div>
            </footer>

        </main>
    )
}

export default App
