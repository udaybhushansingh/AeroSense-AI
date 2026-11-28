
import { useState, useEffect } from 'react'

export default function AIModel() {

    const [metrics, setMetrics] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        fetch('/model_metrics.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Metrics file unavailable')
                }
                return response.json()
            })
            .then(setMetrics)
            .catch(error => setError(error.message))
    }, [])

    if (error) {
        return <div className="panel">{error}</div>
    }

    if (!metrics) {
        return <div className="panel">Loading AI metrics...</div>
    }

    const card = {
        background: '#101c2b',
        border: '1px solid #294158',
        borderRadius: 8,
        padding: 20
    }

    const grid = {
        display: 'grid',
        gridTemplateColumns:
            'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 15,
        marginTop: 20
    }

    const percentage = value =>
        `${(value * 100).toFixed(2)}%`

    const cm = metrics.confusion_matrix

    const rocPoints = metrics.roc_curve.fpr
        .map((value, index) =>
            `${55 + value * 460},${270 - metrics.roc_curve.tpr[index] * 240}`
        )
        .join(' ')

    const counts = metrics.score_distribution.counts
    const bins = metrics.score_distribution.bins
    const maxCount = Math.max(1, ...counts)

    const pipeline = [
        'NASA C-MAPSS FD001 Dataset',
        'Data Cleaning and Sensor Selection',
        'Rolling Statistics and Feature Engineering',
        '80:20 Engine-Level Train-Test Split',
        'StandardScaler Normalization',
        'Isolation Forest Training',
        'Anomaly Classification',
        'Proxy-Based Model Evaluation',
        'AEROSENSE Interactive Dashboard'
    ]

    return (

        <section
            id="model"
            className="panel"
            style={{
                marginBottom: 24,
                padding: 24,
                color: '#ffffff'
            }}
        >

            <div style={{
                color: '#38bdf8',
                fontSize: 11,
                letterSpacing: 2
            }}>
                MACHINE LEARNING INTELLIGENCE
            </div>

            <h2>AI Model Performance</h2>

            <p style={{ color: '#94a3b8' }}>
                Isolation Forest — Unsupervised Anomaly Detection
            </p>

            {/* DATASET STATISTICS */}

            <div style={grid}>

                {[
                    ['TRAINING ENGINES', metrics.training_engines],
                    ['TEST ENGINES', metrics.testing_engines],
                    ['DATASET RECORDS', metrics.dataset_records],
                    ['TEST RECORDS', metrics.test_records],
                    ['ESTIMATORS', metrics.estimators],
                    ['CONTAMINATION', percentage(metrics.contamination)]
                ].map(([label, value]) => (

                    <div key={label} style={card}>

                        <div style={{
                            color: '#94a3b8',
                            fontSize: 11,
                            letterSpacing: 1
                        }}>
                            {label}
                        </div>

                        <div style={{
                            fontSize: 28,
                            fontWeight: 700,
                            color: '#38bdf8',
                            marginTop: 10
                        }}>
                            {value}
                        </div>

                    </div>
                ))}

            </div>

            {/* MODEL PERFORMANCE */}

            <h3 style={{ marginTop: 35 }}>
                Proxy Evaluation Metrics
            </h3>

            <div style={grid}>

                {[
                    ['ACCURACY', percentage(metrics.accuracy), '#38bdf8'],
                    ['PRECISION', percentage(metrics.precision), '#38bdf8'],
                    ['RECALL', percentage(metrics.recall), '#fbbf24'],
                    ['F1 SCORE', percentage(metrics.f1_score), '#ffffff'],
                    ['ROC AUC', metrics.roc_auc.toFixed(4), '#22c55e']
                ].map(([label, value, color]) => (

                    <div key={label} style={card}>

                        <div style={{
                            fontSize: 11,
                            color: '#94a3b8'
                        }}>
                            {label}
                        </div>

                        <div style={{
                            color,
                            fontSize: 30,
                            fontWeight: 700,
                            marginTop: 10
                        }}>
                            {value}
                        </div>

                    </div>
                ))}

            </div>

            {/* CONFUSION MATRIX AND ROC CURVE */}

            <div style={{
                display: 'grid',
                gridTemplateColumns:
                    'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 20,
                marginTop: 30
            }}>

                <div style={card}>

                    <h3>Confusion Matrix</h3>

                    <p style={{
                        fontSize: 12,
                        color: '#94a3b8'
                    }}>
                        Actual proxy labels vs model predictions
                    </p>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 10,
                        marginTop: 25
                    }}>

                        {[
                            ['TRUE NEGATIVE', cm[0][0], '#14532d'],
                            ['FALSE POSITIVE', cm[0][1], '#78350f'],
                            ['FALSE NEGATIVE', cm[1][0], '#7f1d1d'],
                            ['TRUE POSITIVE', cm[1][1], '#166534']
                        ].map(([label, value, color]) => (

                            <div
                                key={label}
                                style={{
                                    background: color,
                                    padding: '30px 10px',
                                    borderRadius: 8,
                                    textAlign: 'center'
                                }}
                            >

                                <div style={{
                                    fontSize: 35,
                                    fontWeight: 700
                                }}>
                                    {value}
                                </div>

                                <div style={{
                                    fontSize: 10,
                                    marginTop: 10
                                }}>
                                    {label}
                                </div>

                            </div>
                        ))}

                    </div>

                </div>

                {/* ROC CURVE */}

                <div style={card}>

                    <h3>ROC Curve</h3>

                    <p style={{ color: '#38bdf8' }}>
                        AUC = {metrics.roc_auc.toFixed(4)}
                    </p>

                    <svg
                        viewBox="0 0 550 320"
                        style={{ width: '100%' }}
                    >

                        {[0, 0.25, 0.5, 0.75, 1].map(value => (

                            <g key={value}>

                                <line
                                    x1={55}
                                    x2={515}
                                    y1={270 - value * 240}
                                    y2={270 - value * 240}
                                    stroke="#294158"
                                />

                                <line
                                    x1={55 + value * 460}
                                    x2={55 + value * 460}
                                    y1={30}
                                    y2={270}
                                    stroke="#294158"
                                />

                                <text
                                    x={42}
                                    y={274 - value * 240}
                                    fill="#94a3b8"
                                    fontSize="11"
                                    textAnchor="end"
                                >
                                    {value}
                                </text>

                                <text
                                    x={55 + value * 460}
                                    y={287}
                                    fill="#94a3b8"
                                    fontSize="11"
                                    textAnchor="middle"
                                >
                                    {value}
                                </text>

                            </g>
                        ))}

                        <line
                            x1="55"
                            y1="270"
                            x2="515"
                            y2="30"
                            stroke="#64748b"
                            strokeDasharray="6 6"
                        />

                        <polyline
                            points={rocPoints}
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="3"
                            strokeLinejoin="round"
                        />

                        <text
                            x="285"
                            y="310"
                            fill="#ffffff"
                            fontSize="12"
                            textAnchor="middle"
                        >
                            False Positive Rate
                        </text>

                        <text
                            transform="translate(13 150) rotate(-90)"
                            fill="#ffffff"
                            fontSize="12"
                            textAnchor="middle"
                        >
                            True Positive Rate
                        </text>

                    </svg>

                </div>

            </div>

            {/* ANOMALY SCORE DISTRIBUTION */}

            <div style={{
                ...card,
                marginTop: 25
            }}>

                <h3>Anomaly Score Distribution</h3>

                <p style={{
                    color: '#94a3b8',
                    fontSize: 12
                }}>
                    Negative decision scores indicate anomalous observations.
                    Hover over a bar to inspect its frequency.
                </p>

                <svg
                    viewBox="0 0 800 280"
                    style={{ width: '100%' }}
                >

                    {[0, 0.25, 0.5, 0.75, 1].map(value => (

                        <g key={value}>

                            <line
                                x1="55"
                                x2="770"
                                y1={230 - value * 200}
                                y2={230 - value * 200}
                                stroke="#294158"
                            />

                            <text
                                x="45"
                                y={234 - value * 200}
                                fill="#94a3b8"
                                fontSize="11"
                                textAnchor="end"
                            >
                                {Math.round(value * maxCount)}
                            </text>

                        </g>
                    ))}

                    {counts.map((count, index) => {

                        const width = 715 / counts.length
                        const height = count / maxCount * 200
                        const midpoint =
                            (bins[index] + bins[index + 1]) / 2

                        return (

                            <rect
                                key={index}
                                x={55 + index * width}
                                y={230 - height}
                                width={width - 2}
                                height={height}
                                rx="2"
                                fill={midpoint < 0
                                    ? '#ff4057'
                                    : '#38bdf8'}
                            >

                                <title>
                                    {`${bins[index].toFixed(4)} to ${bins[index + 1].toFixed(4)}: ${count} observations`}
                                </title>

                            </rect>
                        )
                    })}

                    {bins[0] <= 0 && bins[bins.length - 1] >= 0 && (

                        <line
                            x1={55 + (0 - bins[0]) /
                                (bins[bins.length - 1] - bins[0]) * 715}
                            x2={55 + (0 - bins[0]) /
                                (bins[bins.length - 1] - bins[0]) * 715}
                            y1="20"
                            y2="230"
                            stroke="#ffffff"
                            strokeDasharray="5 5"
                        />

                    )}

                    <text
                        x="410"
                        y="270"
                        fill="#ffffff"
                        fontSize="12"
                        textAnchor="middle"
                    >
                        Isolation Forest Decision Score
                    </text>

                </svg>

                <div style={{
                    display: 'flex',
                    gap: 25,
                    fontSize: 12
                }}>

          <span style={{ color: '#ff4057' }}>
            ● Negative score bins
          </span>

                    <span style={{ color: '#38bdf8' }}>
            ● Non-negative score bins
          </span>

                </div>

            </div>

            {/* MACHINE LEARNING PIPELINE */}

            <h3 style={{ marginTop: 35 }}>
                Machine Learning Architecture
            </h3>

            <div style={grid}>

                {pipeline.map((step, index) => (

                    <div key={step} style={card}>

                        <div style={{
                            color: '#38bdf8',
                            fontSize: 23,
                            fontWeight: 700
                        }}>
                            {String(index + 1).padStart(2, '0')}
                        </div>

                        <div style={{
                            marginTop: 12,
                            fontSize: 13
                        }}>
                            {step}
                        </div>

                    </div>
                ))}

            </div>

            {/* MODEL INTERPRETATION */}

            <div style={{
                ...card,
                marginTop: 25
            }}>

                <h3>Model Interpretation and Limitations</h3>

                <p style={{
                    color: '#cbd5e1',
                    lineHeight: 1.8
                }}>
                    The Isolation Forest model evaluates unusual
                    multivariate sensor behaviour using learned
                    statistical patterns.
                </p>

                <p style={{
                    color: '#22c55e',
                    lineHeight: 1.8
                }}>
                    ROC-AUC: {metrics.roc_auc.toFixed(4)}.
                    This measures ranking performance against
                    the selected degradation proxy.
                </p>

                <p style={{
                    color: '#fbbf24',
                    lineHeight: 1.8
                }}>
                    Recall: {percentage(metrics.recall)}.
                    The current threshold misses many observations
                    belonging to the late-life degradation proxy.
                </p>

                <p style={{
                    color: '#94a3b8',
                    fontSize: 12,
                    lineHeight: 1.8
                }}>
                    Evaluation labels are derived from recorded
                    remaining useful life below 30 cycles.
                    These are proxy labels, not verified mechanical
                    fault labels. C-MAPSS contains simulated
                    turbofan data, not actual Su-57 telemetry.
                    The model is an academic demonstration,
                    not a certified aircraft diagnostic system.
                </p>

            </div>

        </section>
    )
}
