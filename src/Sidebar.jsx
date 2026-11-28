
export default function Sidebar({
                                    activeSection,
                                    onNavigate
                                }) {

    const sections = [
        { id: 'overview', icon: '▦', name: 'Overview' },
        { id: 'aircraft', icon: '✈', name: 'Aircraft' },
        { id: 'engine', icon: '⚙', name: 'Engine' },
        { id: 'telemetry', icon: '⌁', name: 'Telemetry' },
        { id: 'fleet', icon: '◉', name: 'Fleet Intelligence' },
        { id: 'diagnostics', icon: '◇', name: 'Diagnostics' },
        { id: 'reports', icon: '▤', name: 'Reports' },
        { id: 'model', icon: '⬡', name: 'AI Model' }
    ]

    return (

        <aside className="aero-sidebar">

            <div className="sidebar-brand">

                <div className="sidebar-logo">
                    A
                </div>

                <h2>AEROSENSE</h2>

                <p>INTELLIGENCE SYSTEM</p>

            </div>

            <div className="sidebar-divider"/>

            <div className="sidebar-label">
                COMMAND CENTER
            </div>

            <nav className="sidebar-navigation">

                {sections.map(section => (

                    <button
                        key={section.id}
                        className={`sidebar-button ${
                            activeSection === section.id
                                ? 'active'
                                : ''
                        }`}
                        onClick={() => onNavigate(section.id)}
                    >

            <span className="sidebar-icon">
              {section.icon}
            </span>

                        <span>
              {section.name}
            </span>

                    </button>

                ))}

            </nav>

            <div className="sidebar-bottom">

                <div className="sidebar-divider"/>

                <div className="sidebar-label">
                    SYSTEM STATUS
                </div>

                <div className="sidebar-status">

                    <span className="online-dot"/>

                    DATA REPLAY MODE

                </div>

                <div className="sidebar-version">
                    NASA C-MAPSS FD001
                </div>

                <div className="sidebar-version">
                    AEROSENSE V1.0
                </div>

                <div className="sidebar-version">
                    APPLIED PREDICTIVE ANALYSIS
                </div>

            </div>

        </aside>
    )
}
