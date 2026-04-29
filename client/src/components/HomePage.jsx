import { TEST_CONFIGS } from '../testConfigs';

export default function HomePage({ onNavigate }) {
  const stats = [
    { icon: '🧪', value: '10', label: 'Test Methods', desc: 'Fully supported ISRM tests' },
    { icon: '📊', value: '38+', label: 'Parameters', desc: 'Standardised data fields' },
    { icon: '📁', value: '4', label: 'Export Formats', desc: 'CSV, XML, Excel, AGS4NZ' },
    { icon: '📐', value: '9', label: 'Auto Calculations', desc: 'Real-time formula engine' },
  ];

  const steps = [
    { num: '01', title: 'Select a Test', desc: 'Choose from 10 ISRM Suggested Methods — UCS, Triaxial, Tensile, Point Load, and more.' },
    { num: '02', title: 'Enter Data', desc: 'Fill in specimen dimensions, test parameters, and upload raw machine data.' },
    { num: '03', title: 'Auto-Calculate', desc: 'The system runs ISRM equations automatically — σc, E, ν, Is(50), KIc, and more.' },
    { num: '04', title: 'Export Report', desc: 'Generate ISRM-compliant reports in XML, Excel, CSV, or AGS4NZ format.' },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="home-hero">
        <div className="home-hero-badge">Based on Zheng et al. (2014) — Rock Mech Rock Eng 47:221–254</div>
        <h2 className="home-hero-title">
          ISRM Rock Laboratory
          <span className="home-hero-gradient"> Testing System</span>
        </h2>
        <p className="home-hero-subtitle">
          A digital platform for standardised rock mechanics laboratory testing,
          data entry, automated calculations, and ISRM-compliant electronic reporting.
        </p>
        <div className="home-hero-subtitle" style={{ fontSize: 12, marginTop: 4, opacity: 0.6 }}>
          MTP Project — Mining Engineering — IIT Kharagpur
        </div>
        <div className="home-hero-actions">
          <button className="btn btn-accent btn-lg" onClick={() => onNavigate('entry')}>
            🚀 Start Testing
          </button>
          <button className="btn btn-lg" onClick={() => onNavigate('methods')}>
            📋 View Test Methods
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="home-stats">
        {stats.map(s => (
          <div className="home-stat-card" key={s.label}>
            <div className="home-stat-icon">{s.icon}</div>
            <div className="home-stat-value">{s.value}</div>
            <div className="home-stat-label">{s.label}</div>
            <div className="home-stat-desc">{s.desc}</div>
          </div>
        ))}
      </div>

      {/* Quick Start Guide */}
      <div className="home-section">
        <h3 className="home-section-title">Quick Start Guide</h3>
        <div className="home-steps">
          {steps.map(step => (
            <div className="home-step" key={step.num}>
              <div className="home-step-num">{step.num}</div>
              <div className="home-step-content">
                <div className="home-step-title">{step.title}</div>
                <div className="home-step-desc">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Supported Tests */}
      <div className="home-section">
        <h3 className="home-section-title">Supported Test Methods</h3>
        <div className="home-tests-grid">
          {TEST_CONFIGS.map(t => (
            <div className="home-test-chip" key={t.key} onClick={() => onNavigate('entry', t.key)}
              style={{ borderColor: t.color + '40' }}>
              <span className="home-test-dot" style={{ background: t.color }} />
              <span className="home-test-key" style={{ color: t.color }}>{t.key}</span>
              <span className="home-test-name">{t.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Paper Reference */}
      <div className="home-reference">
        <div className="home-reference-icon">📖</div>
        <div>
          <div className="home-reference-title">Reference</div>
          <div className="home-reference-text">
            Zheng, Z., Feng, X.-T., Zhang, X.-W., Zhao, J., & Hudson, J. A. (2014).
            <em> ISRM Suggested Method for Reporting Rock Laboratory Test Data in Electronic Format.</em>
            {' '}Rock Mechanics and Rock Engineering, 47, 221–254.
          </div>
        </div>
      </div>
    </div>
  );
}
