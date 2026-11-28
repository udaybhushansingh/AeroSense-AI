
import { useMemo } from 'react'

const sensors = {

        sensor_1: 'Fan inlet temperature',
        sensor_2: 'LP compressor outlet temperature',
        sensor_3: 'HP compressor outlet temperature',
        sensor_4: 'LP turbine outlet temperature',
        sensor_5: 'Fan inlet pressure',
        sensor_6: 'Bypass duct pressure',
        sensor_7: 'HP compressor outlet pressure',
        sensor_8: 'Physical fan speed',
        sensor_9: 'Physical core speed',
        sensor_10: 'Engine pressure ratio',
        sensor_11: 'HP compressor outlet static pressure',
        sensor_12: 'Fuel flow to static pressure ratio',
        sensor_13: 'Corrected fan speed',
        sensor_14: 'Corrected core speed',
        sensor_15: 'Bypass ratio',
        sensor_16: 'Burner fuel-air ratio',
        sensor_17: 'Bleed enthalpy',
        sensor_18: 'Demanded fan speed',
        sensor_19: 'Demanded corrected fan speed',
        sensor_20: 'HP turbine coolant bleed',
        sensor_21: 'LP turbine coolant bleed'
    }

export default function Diagnostics({
                                        engineData,
                                        current,
                                        onSelectCycle
                                    }) {

    const normalData = useMemo(() =>
            engineData.filter(row => row.anomaly === 1),
        [engineData]
    )

    const anomalyLog = useMemo(() =>
            engineData
                .map((row, index) => ({ ...row, index }))
                .filter(row => row.anomaly === -1),
        [engineData]
    )

    const sensorStats = useMemo(() => {

        return Object.entries(sensors).map(([key, name]) => {

            const values = normalData
                .map(row => Number(row[key]))
                .filter(Number.isFinite)

            const reading = Number(current[key])

            if (values.length < 2 || !Number.isFinite(reading)) {
                return {
                    key, name, reading,
                    z: null,
                    status: 'UNAVAILABLE',
                    color: '#94a3b8'
                }
            }

            const mean =
                values.reduce((a, b) => a + b, 0) / values.length

            const variance =
                values.reduce((sum, value) =>
                    sum + (value - mean) ** 2, 0
                ) / values.length

            const std = Math.sqrt(variance)

            const z = std > 0
                ? Math.abs(reading - mean) / std
                : null

            let status = 'UNAVAILABLE'
            let color = '#94a3b8'

            if (z !== null) {
                status = 'WITHIN RANGE'
                color = '#22c55e'

                if (z >= 3) {
                    status = 'HIGH DEVIATION'
                    color = '#ff4057'
                } else if (z >= 2) {
                    status = 'ELEVATED'
                    color = '#fbbf24'
                }
            }

            return {
                key,
                name,
                reading,
                mean,
                std,
                z,
                status,
                color
            }
        })

    }, [normalData, current])

    function downloadReport() {

        const columns = [
            'engine_id',
            'cycle',
            'RUL',
            'anomaly_score',
            'anomaly',
            ...Object.keys(sensors)
        ]

        const rows = engineData.map(row =>
            columns.map(key => row[key] ?? '').join(',')
        )

        const csv = [columns.join(','), ...rows].join('\n')

        const blob = new Blob(
            [csv],
            { type: 'text/csv;charset=utf-8;' }
        )

        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')

        link.href = url
        link.download =
            `AEROSENSE_Engine_${current.engine_id}_Report.csv`

        document.body.appendChild(link)
        link.click()
        link.remove()

        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    return (
        <>

            <section className="panel" style={{ marginBottom: 20 }}>

                <div className="panel-header">

                    <div>
                        <div className="eyebrow">
                            STATISTICAL DIAGNOSTICS
                        </div>

                        <h2>Sensor Deviation Monitor</h2>
                    </div>

                    <button onClick={downloadReport}>
                        ↓ Export Engine Report
                    </button>

                </div>

                <p style={{ marginBottom: 20 }}>
                    Current readings compared with observations
                    classified as normal for the selected engine.
                </p>

                <div className="sensor-grid">

                    {sensorStats.map(sensor => (

                        <div className="sensor-card" key={sensor.key}>

                            <div className="sensor-id">
                                {sensor.key.replace('_', ' ').toUpperCase()}
                            </div>

                            <div className="sensor-name">
                                {sensor.name}
                            </div>

                            <div className="sensor-value">
                                {Number.isFinite(sensor.reading)
                                    ? sensor.reading.toFixed(3)
                                    : 'N/A'}
                            </div>

                            <div style={{
                                height: 5,
                                background: '#24364a',
                                borderRadius: 5,
                                margin: '15px 0 10px',
                                overflow: 'hidden'
                            }}>

                                <div style={{
                                    width: `${Math.min(
                                        (sensor.z ?? 0) / 4 * 100, 100
                                    )}%`,
                                    height: '100%',
                                    background: sensor.color,
                                    transition: 'width 0.2s'
                                }} />

                            </div>

                            <div style={{
                                color: sensor.color,
                                fontSize: 10,
                                fontWeight: 700,
                                letterSpacing: 1
                            }}>
                                ● {sensor.status}
                            </div>

                            <p style={{ fontSize: 10 }}>
                                Z-score: {
                                sensor.z === null
                                    ? 'N/A'
                                    : sensor.z.toFixed(2)
                            }
                            </p>

                        </div>

                    ))}

                </div>

                <p style={{ marginTop: 15, fontSize: 11 }}>
                    Statistical thresholds: elevated at 2 standard
                    deviations and high deviation at 3.
                    These indicators are descriptive, not certified
                    engineering safety limits or fault diagnoses.
                </p>

            </section>

            <section className="panel" style={{ marginBottom: 20 }}>

                <div className="eyebrow">
                    HISTORICAL DIAGNOSTICS
                </div>

                <h2>Anomaly Event Log</h2>

                <p style={{ marginBottom: 15 }}>
                    Engine {current.engine_id} ·
                    {' '}{anomalyLog.length} flagged observations
                </p>

                <div style={{
                    overflow: 'auto',
                    maxHeight: 380
                }}>

                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        textAlign: 'left',
                        fontSize: 12
                    }}>

                        <thead style={{
                            position: 'sticky',
                            top: 0,
                            background: '#132235'
                        }}>

                        <tr>
                            {[
                                'EVENT',
                                'CYCLE',
                                'DECISION SCORE',
                                'RECORDED RUL',
                                'STATUS',
                                'ACTION'
                            ].map(label => (
                                <th key={label} style={{
                                    padding: 14,
                                    color: '#94a3b8',
                                    fontSize: 10,
                                    letterSpacing: 1
                                }}>
                                    {label}
                                </th>
                            ))}
                        </tr>

                        </thead>

                        <tbody>

                        {anomalyLog.map((row, i) => (

                            <tr key={row.cycle} style={{
                                borderBottom: '1px solid #233449',
                                background: row.cycle === current.cycle
                                    ? '#341923'
                                    : 'transparent'
                            }}>

                                <td style={{ padding: 14 }}>
                                    EVT-{String(i + 1).padStart(3, '0')}
                                </td>

                                <td style={{ padding: 14 }}>
                                    {row.cycle}
                                </td>

                                <td style={{
                                    padding: 14,
                                    color: '#ff4057'
                                }}>
                                    {row.anomaly_score.toFixed(4)}
                                </td>

                                <td style={{ padding: 14 }}>
                                    {row.RUL} cycles
                                </td>

                                <td style={{
                                    padding: 14,
                                    color: '#fb7185'
                                }}>
                                    ANOMALY
                                </td>

                                <td style={{ padding: 14 }}>
                                    <button onClick={() =>
                                        onSelectCycle(row.index)
                                    }>
                                        Inspect
                                    </button>
                                </td>

                            </tr>

                        ))}

                        {anomalyLog.length === 0 && (
                            <tr>
                                <td colSpan={6} style={{
                                    padding: 25,
                                    color: '#22c55e',
                                    textAlign: 'center'
                                }}>
                                    No anomalies flagged for this engine.
                                </td>
                            </tr>
                        )}

                        </tbody>

                    </table>

                </div>

            </section>

        </>
    )
}
