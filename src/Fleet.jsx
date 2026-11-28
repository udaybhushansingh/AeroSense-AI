
import { useMemo } from 'react'

export default function Fleet({
                                  data,
                                  engineId,
                                  onSelectEngine
                              }) {

    const fleet = useMemo(() => {

        const groups = {}

        data.forEach(row => {

            const id = row.engine_id

            if (!groups[id]) {
                groups[id] = {
                    id,
                    cycles: 0,
                    anomalies: 0
                }
            }

            groups[id].cycles++

            if (row.anomaly === -1) {
                groups[id].anomalies++
            }
        })

        return Object.values(groups)
            .map(engine => ({
                ...engine,
                rate: engine.anomalies / engine.cycles * 100
            }))
            .sort((a, b) => b.rate - a.rate)

    }, [data])

    const totalCycles = fleet.reduce(
        (sum, engine) => sum + engine.cycles, 0
    )

    const totalAnomalies = fleet.reduce(
        (sum, engine) => sum + engine.anomalies, 0
    )

    const flaggedEngines = fleet.filter(
        engine => engine.anomalies > 0
    ).length

    const fleetRate = totalCycles
        ? totalAnomalies / totalCycles * 100
        : 0

    function getColor(rate) {

        if (rate >= 8) return '#ff4057'
        if (rate >= 5) return '#fbbf24'

        return '#22c55e'
    }

    function getStatus(rate) {

        if (rate >= 8) return 'HIGH'
        if (rate >= 5) return 'ELEVATED'

        return 'LOW'
    }

    const cardStyle = {
        background: '#080808',
        border: '1px solid #333333',
        borderRadius: 8,
        padding: 20
    }

    const labelStyle = {
        fontSize: 11,
        color: '#aaaaaa',
        letterSpacing: 1.2
    }

    const valueStyle = {
        fontSize: 32,
        fontWeight: 700,
        color: '#ffffff',
        marginTop: 8
    }

    const maxRate = Math.max(
        10,
        ...fleet.map(engine => engine.rate)
    )

    return (

        <section
            className="panel"
            style={{
                background: '#000000',
                color: '#ffffff',
                marginBottom: 24,
                padding: 24
            }}
        >

            <h2 style={{ letterSpacing: 2 }}>
                FLEET INTELLIGENCE
            </h2>

            <p style={{ color: '#aaaaaa' }}>
                Fleet-wide anomaly monitoring and engine comparison
            </p>

            {/* FLEET METRICS */}

            <div style={{
                display: 'grid',
                gridTemplateColumns:
                    'repeat(auto-fit, minmax(170px, 1fr))',
                gap: 15,
                marginTop: 24
            }}>

                {[
                    ['TOTAL ENGINES', fleet.length],
                    ['RECORDED CYCLES', totalCycles],
                    ['FLAGGED ENGINES', flaggedEngines],
                    ['ANOMALY EVENTS', totalAnomalies],
                    ['FLEET ANOMALY RATE', `${fleetRate.toFixed(2)}%`]
                ].map(([label, value]) => (

                    <div key={label} style={cardStyle}>

                        <div style={labelStyle}>
                            {label}
                        </div>

                        <div style={valueStyle}>
                            {value}
                        </div>

                    </div>
                ))}

            </div>

            {/* ENGINE HEATMAP */}

            <h3 style={{ marginTop: 35 }}>
                Fleet Anomaly Heatmap
            </h3>

            <p style={{
                color: '#aaaaaa',
                fontSize: 12
            }}>
                Select an engine to open its diagnostic view.
            </p>

            <div style={{
                display: 'grid',
                gridTemplateColumns:
                    'repeat(auto-fit, minmax(130px, 1fr))',
                gap: 12,
                marginTop: 20
            }}>

                {[...fleet]
                    .sort((a, b) => a.id - b.id)
                    .map(engine => (

                        <button
                            key={engine.id}
                            onClick={() => onSelectEngine(engine.id)}
                            style={{
                                background: '#080808',
                                color: '#ffffff',
                                border: `1px solid ${getColor(engine.rate)}`,
                                borderRadius: 8,
                                padding: 18,
                                cursor: 'pointer',
                                outline: Number(engineId) === Number(engine.id)
                                    ? '2px solid white'
                                    : 'none'
                            }}
                        >

                            <div style={{
                                fontSize: 24,
                                color: getColor(engine.rate)
                            }}>
                                ✈
                            </div>

                            <div style={{
                                fontWeight: 700,
                                marginTop: 8
                            }}>
                                ENGINE {String(engine.id).padStart(2, '0')}
                            </div>

                            <div style={{
                                fontSize: 22,
                                marginTop: 8
                            }}>
                                {engine.rate.toFixed(2)}%
                            </div>

                            <div style={{
                                color: getColor(engine.rate),
                                fontSize: 10,
                                marginTop: 5
                            }}>
                                {getStatus(engine.rate)}
                            </div>

                        </button>
                    ))}

            </div>

            {/* HEATMAP LEGEND */}

            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 25,
                marginTop: 20,
                fontSize: 12
            }}>

        <span style={{ color: '#22c55e' }}>
          ● LOW: below 5%
        </span>

                <span style={{ color: '#fbbf24' }}>
          ● ELEVATED: 5% to below 8%
        </span>

                <span style={{ color: '#ff4057' }}>
          ● HIGH: 8% and above
        </span>

            </div>

            {/* ANOMALY RANKING */}

            <h3 style={{ marginTop: 40 }}>
                Engine Anomaly Ranking
            </h3>

            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                marginTop: 20
            }}>

                {fleet.map((engine, index) => (

                    <div
                        key={engine.id}
                        onClick={() => onSelectEngine(engine.id)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 15,
                            cursor: 'pointer'
                        }}
                    >

                        <div style={{
                            width: 25,
                            color: '#777777',
                            fontSize: 12
                        }}>
                            {String(index + 1).padStart(2, '0')}
                        </div>

                        <div style={{
                            width: 85,
                            fontSize: 12
                        }}>
                            Engine {engine.id}
                        </div>

                        <div style={{
                            flex: 1,
                            height: 12,
                            background: '#222222',
                            borderRadius: 4,
                            overflow: 'hidden'
                        }}>

                            <div style={{
                                height: '100%',
                                width: `${engine.rate / maxRate * 100}%`,
                                background: getColor(engine.rate),
                                borderRadius: 4
                            }}/>

                        </div>

                        <div style={{
                            width: 65,
                            textAlign: 'right',
                            color: getColor(engine.rate),
                            fontWeight: 600
                        }}>
                            {engine.rate.toFixed(2)}%
                        </div>

                    </div>
                ))}

            </div>

            {/* ENGINE COMPARISON TABLE */}

            <h3 style={{ marginTop: 40 }}>
                Fleet Diagnostic Summary
            </h3>

            <div style={{
                overflowX: 'auto',
                marginTop: 20
            }}>

                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    textAlign: 'left',
                    fontSize: 13
                }}>

                    <thead style={{ background: '#222222' }}>

                    <tr>
                        {[
                            'RANK',
                            'ENGINE',
                            'CYCLES',
                            'ANOMALIES',
                            'ANOMALY RATE',
                            'CATEGORY',
                            'ACTION'
                        ].map(title => (

                            <th key={title} style={{ padding: 14 }}>
                                {title}
                            </th>

                        ))}
                    </tr>

                    </thead>

                    <tbody>

                    {fleet.map((engine, index) => (

                        <tr
                            key={engine.id}
                            style={{
                                background: index % 2
                                    ? '#111111'
                                    : '#080808',
                                borderBottom: '1px solid #222222'
                            }}
                        >

                            <td style={{ padding: 14 }}>
                                {index + 1}
                            </td>

                            <td style={{ padding: 14 }}>
                                Engine {engine.id}
                            </td>

                            <td style={{ padding: 14 }}>
                                {engine.cycles}
                            </td>

                            <td style={{ padding: 14 }}>
                                {engine.anomalies}
                            </td>

                            <td style={{ padding: 14 }}>
                                {engine.rate.toFixed(2)}%
                            </td>

                            <td style={{
                                padding: 14,
                                color: getColor(engine.rate)
                            }}>
                                {getStatus(engine.rate)}
                            </td>

                            <td style={{ padding: 14 }}>

                                <button
                                    onClick={() => onSelectEngine(engine.id)}
                                    style={{
                                        background: '#000000',
                                        color: '#ffffff',
                                        border: '1px solid #555555'
                                    }}
                                >
                                    Inspect
                                </button>

                            </td>

                        </tr>
                    ))}

                    </tbody>

                </table>

            </div>

            <p style={{
                marginTop: 25,
                color: '#888888',
                fontSize: 11,
                lineHeight: 1.7
            }}>
                Fleet statistics are calculated from the available
                C-MAPSS test-engine observations. Anomaly-rate
                categories are illustrative thresholds, not
                certified mechanical health or safety assessments.
            </p>

        </section>
    )
}
