

import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

const sensors = {
    sensor_2: 'LPC outlet temperature',
    sensor_3: 'HPC outlet temperature',
    sensor_4: 'LPT outlet temperature',
    sensor_7: 'HPC outlet pressure',
    sensor_8: 'Physical fan speed',
    sensor_9: 'Physical core speed',
    sensor_11: 'HPC static pressure',
    sensor_12: 'Fuel flow to Ps30 ratio',
    sensor_15: 'Bypass ratio',
    sensor_17: 'Bleed enthalpy',
    sensor_20: 'HPT coolant bleed',
    sensor_21: 'LPT coolant bleed'
}

export default function Report({ engineData, current }) {

    function generatePDF() {

        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        })

        const isAnomaly = current.anomaly === -1

        const status = isAnomaly
            ? 'ANOMALY DETECTED'
            : 'NORMAL'

        const statusColor = isAnomaly
            ? [255, 64, 87]
            : [34, 197, 94]

        const anomalies = engineData.filter(
            row => row.anomaly === -1
        )

        const anomalyRate =
            anomalies.length / engineData.length * 100

        // Black background

        function background() {
            doc.setFillColor(0, 0, 0)
            doc.rect(0, 0, 210, 297, 'F')
            doc.setTextColor(255, 255, 255)
        }

        function newPage() {
            doc.addPage()
            background()
        }

        function heading(text, y) {
            doc.setTextColor(255, 255, 255)
            doc.setFont('helvetica', 'bold')
            doc.setFontSize(15)
            doc.text(text, 14, y)
        }

        function paragraph(text, y) {
            doc.setFont('helvetica', 'normal')
            doc.setFontSize(10)
            doc.setTextColor(255, 255, 255)

            const lines = doc.splitTextToSize(text, 182)
            doc.text(lines, 14, y)

            return y + lines.length * 5 + 5
        }

        // Dark table styling

        function darkTable(options) {

            const firstPage = doc.getNumberOfPages()

            autoTable(doc, {
                theme: 'grid',

                margin: {
                    top: 20,
                    bottom: 24,
                    left: 14,
                    right: 14
                },

                styles: {
                    fillColor: [10, 10, 10],
                    textColor: [255, 255, 255],
                    lineColor: [60, 60, 60],
                    lineWidth: 0.15,
                    fontSize: 9,
                    cellPadding: 3
                },

                headStyles: {
                    fillColor: [35, 35, 35],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold'
                },

                alternateRowStyles: {
                    fillColor: [17, 17, 17]
                },

                willDrawPage: () => {
                    if (doc.getNumberOfPages() > firstPage) {
                        background()
                    }
                },

                ...options
            })
        }

        // PAGE 1: ENGINE OVERVIEW

        background()

        doc.setFont('helvetica', 'bold')
        doc.setFontSize(32)
        doc.text('AEROSENSE', 14, 23)

        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')

        doc.text(
            'AI AIRCRAFT PREDICTIVE MAINTENANCE',
            14, 32
        )

        doc.setDrawColor(80, 80, 80)
        doc.line(14, 39, 196, 39)

        doc.setFontSize(12)
        doc.text('ENGINE DIAGNOSTIC REPORT', 14, 49)

        doc.setFontSize(10)

        doc.text(
            `Report ID: AS-${current.engine_id}-${current.cycle}`,
            14, 60
        )

        doc.text(
            `Generated: ${new Date().toLocaleString()}`,
            14, 67
        )

        doc.text('Dataset: NASA C-MAPSS FD001', 14, 74)
        doc.text('Algorithm: Isolation Forest', 14, 81)

        // Status indicator

        doc.setDrawColor(...statusColor)
        doc.setLineWidth(0.5)
        doc.roundedRect(14, 90, 182, 15, 2, 2, 'S')

        doc.setTextColor(...statusColor)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(13)
        doc.text(status, 20, 100)

        heading('01. Engine Summary', 120)

        darkTable({
            startY: 127,

            head: [['PARAMETER', 'OBSERVATION']],

            body: [
                ['Engine ID', String(current.engine_id)],
                ['Operating cycle', String(current.cycle)],
                ['Total recorded cycles', String(engineData.length)],
                ['Decision score', current.anomaly_score.toFixed(5)],
                ['Recorded RUL', `${current.RUL} cycles`],
                ['Flagged observations', String(anomalies.length)],
                ['Anomaly rate', `${anomalyRate.toFixed(2)}%`],
                ['Classification', status],
                ['Aircraft visualization', 'Su-57 Felon'],
                ['Learning type', 'Unsupervised Machine Learning']
            ]
        })

        // PAGE 2: SENSOR READINGS

        newPage()

        heading('02. Current Sensor Readings', 22)

        darkTable({
            startY: 30,

            head: [['SENSOR', 'PARAMETER', 'READING']],

            body: Object.entries(sensors).map(([key, name]) => [
                key.replace('_', ' ').toUpperCase(),
                name,

                current[key] != null &&
                Number.isFinite(Number(current[key]))
                    ? Number(current[key]).toFixed(3)
                    : 'N/A'
            ])
        })

        let y = doc.lastAutoTable.finalY + 15

        heading('03. Diagnostic Interpretation', y)

        paragraph(
            isAnomaly
                ? 'The Isolation Forest model has classified this operating cycle as unusual relative to its learned reference distribution. Further engineering investigation is required to establish the cause.'
                : 'The selected operating cycle falls within the normal region learned by the Isolation Forest model. This classification does not guarantee mechanical safety.',
            y + 10
        )

        // PAGE 3: ANOMALY HISTORY

        newPage()

        heading('04. Historical Anomaly Log', 22)

        paragraph(
            `Engine ${current.engine_id} contains ${anomalies.length} flagged observations across ${engineData.length} recorded operating cycles.`,
            32
        )

        darkTable({
            startY: 47,

            head: [
                ['EVENT', 'CYCLE', 'SCORE', 'RUL', 'STATUS']
            ],

            body: anomalies.length
                ? anomalies.map((row, index) => [
                    `EVT-${String(index + 1).padStart(3, '0')}`,
                    row.cycle,
                    row.anomaly_score.toFixed(5),
                    `${row.RUL} cycles`,
                    'ANOMALY'
                ])
                : [['-', '-', '-', '-', 'No anomalies']],

            didParseCell: data => {
                if (
                    data.section === 'body' &&
                    data.column.index === 4 &&
                    anomalies.length
                ) {
                    data.cell.styles.textColor = [255, 64, 87]
                }
            }
        })

        // PAGE 4: METHODOLOGY

        newPage()

        heading('05. Model Methodology', 22)

        darkTable({
            startY: 30,

            head: [['PROPERTY', 'DESCRIPTION']],

            body: [
                ['Dataset', 'NASA C-MAPSS FD001'],
                ['Algorithm', 'Isolation Forest'],
                ['Learning type', 'Unsupervised'],
                ['Preprocessing', 'StandardScaler'],
                ['Feature engineering', 'Rolling statistics and sensor changes'],
                ['Number of estimators', '200'],
                ['Contamination assumption', '5 percent'],
                ['Decision threshold', 'Zero'],
                ['Negative score', 'Anomalous observation'],
                ['Non-negative score', 'Normal observation'],
                ['Visualization', 'React and Three.js']
            ]
        })

        y = doc.lastAutoTable.finalY + 15

        heading('06. Limitations', y)

        y += 10

        const limitations = [
            'This report is intended for academic demonstration under Applied Predictive Analysis.',
            'NASA C-MAPSS contains simulated turbofan degradation data, not actual Su-57 telemetry.',
            'Recorded remaining useful life is derived from the known dataset lifespan, not predicted.',
            'Anomaly classifications do not establish confirmed mechanical faults.',
            'This report must not be used for operational aircraft maintenance or safety decisions.'
        ]

        limitations.forEach(text => {

            if (y > 250) {
                newPage()
                y = 22
            }

            y = paragraph(text, y)
        })

        // FOOTERS ON EVERY PAGE

        const pages = doc.getNumberOfPages()

        for (let i = 1; i <= pages; i++) {

            doc.setPage(i)

            doc.setDrawColor(70, 70, 70)
            doc.setLineWidth(0.2)
            doc.line(14, 278, 196, 278)

            doc.setTextColor(255, 255, 255)
            doc.setFontSize(8)
            doc.setFont('helvetica', 'normal')

            doc.text(
                'AEROSENSE | Academic Diagnostic Report',
                14, 286
            )

            doc.text(
                `PAGE ${i} / ${pages}`,
                196, 286,
                { align: 'right' }
            )
        }

        doc.save(
            `AEROSENSE_Engine_${current.engine_id}_Cycle_${current.cycle}.pdf`
        )
    }

    return (
        <button
            onClick={generatePDF}
            style={{
                color: '#ffffff',
                borderColor: '#ffffff',
                background: '#000000'
            }}
        >
            Download PDF Report
        </button>
    )
}
