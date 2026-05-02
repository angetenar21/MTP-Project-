import { TEST_CONFIGS } from '../testConfigs';
import { Icon } from '../icons';

export default function HomePage({ onNavigate }) {
  return (
    <div className="home-page">
      <div className="home-hero-clean">
        <h2 className="home-title">ISRM Rock Laboratory Testing System</h2>
        <p className="home-subtitle">
          A digital platform for standardised rock mechanics laboratory testing, data entry, automated calculations, and ISRM-compliant electronic reporting.
        </p>
        <div className="home-actions-clean">
          <button className="btn btn-accent" onClick={() => onNavigate('entry')}>
            {Icon.edit} Start Testing
          </button>
          <button className="btn" onClick={() => onNavigate('methods')}>
            {Icon.list} View Test Methods
          </button>
        </div>
      </div>

      <div className="home-grid-clean">
        <div className="home-card">
          <div className="home-card-header">
            <span className="home-card-icon">{Icon.list}</span>
            <h3>Supported Test Methods</h3>
          </div>
          <div className="home-test-list">
            {TEST_CONFIGS.map(t => (
              <div className="home-test-item" key={t.key} onClick={() => onNavigate('entry', t.key)}>
                <span className="home-test-key">{t.key}</span>
                <span className="home-test-name">{t.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="home-card">
          <div className="home-card-header">
            <span className="home-card-icon">{Icon.book}</span>
            <h3>System Features</h3>
          </div>
          <ul className="home-feature-list">
            <li><strong>10 Standardised Tests:</strong> Full compliance with ISRM suggested methods.</li>
            <li><strong>Automated Calculations:</strong> Real-time processing of σc, E, ν, Is(50), KIc, and more.</li>
            <li><strong>Data Validation:</strong> Built-in constraints and bounds checking.</li>
            <li><strong>Export Capabilities:</strong> Generate AGS4NZ, XML, Excel, and CSV datasets.</li>
            <li><strong>Printable Reports:</strong> High-contrast, clean test summaries.</li>
          </ul>
        </div>
      </div>

      <div className="home-reference-clean">
        <span className="home-ref-icon">{Icon.book}</span>
        <div className="home-ref-content">
          <strong>Reference Standard</strong>
          Zheng H, Feng X-T, Chen Z, Hudson JA, Wang Y (2014). <em>ISRM Suggested Method for Reporting Rock Laboratory Test Data in Electronic Format.</em> Rock Mechanics and Rock Engineering, 47(1), 221–254. DOI: 10.1007/s00603-013-0440-5
        </div>
      </div>
    </div>
  );
}
