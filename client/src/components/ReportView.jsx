import { useState, useEffect } from 'react';
import { TEST_CONFIGS, getTestConfig } from '../testConfigs';
import { Icon } from '../icons';
import { api } from '../api';

function getResultLabel(config, k) {
  const lbl = config.resultLabels && config.resultLabels[k];
  if (!lbl) return { name: k, symbol: k };
  if (typeof lbl === 'string') return { name: lbl, symbol: k };
  return lbl;
}

async function downloadFile(url, testType) {
  try {
    const res = await fetch(url);
    if (!res.ok) { alert('Export failed: ' + (await res.text())); return; }
    const blob = await res.blob();
    const cd = res.headers.get('Content-Disposition');
    const match = cd && cd.match(/filename="?([^"]+)"?/);
    const fname = match ? match[1] : `${testType}_export`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  } catch (e) { console.error(e); alert('Download failed'); }
}

export default function ReportView({ project, allSpecimens }) {
  const [testType, setTestType] = useState('UCS');
  const [apparatus, setApparatus] = useState({});

  const config = getTestConfig(testType);
  const specimens = allSpecimens[testType] || [];

  useEffect(() => {
    api.getApparatus(testType).then(setApparatus).catch(() => setApparatus({}));
  }, [testType]);

  const fileName = `${project.project_site || 'Site'}_${project.rock_type || 'Rock'}_${project.formation_code || 'Code'}_${testType}`;

  // All columns required by Fig. 9
  const reportColumns = [
    { key: 'specimen_no', label: 'Specimen No', getter: s => s.specimen_no },
    { key: 'diameter', label: 'Diameter (mm)', getter: s => s.fields.diameter },
    { key: 'height', label: 'Height (mm)', getter: s => s.fields.height || s.fields.thickness },
    { key: 'ends_flatness', label: 'Ends Flatness (mm)', getter: s => s.fields.ends_flatness },
    { key: 'sides_smoothness', label: 'Sides Smoothness (mm)', getter: s => s.fields.sides_smoothness },
    { key: 'water_content', label: 'Water Content (%)', getter: s => s.fields.water_content },
    { key: 'saturation_degree', label: 'Saturation (%)', getter: s => s.fields.saturation_degree },
    { key: 'test_duration', label: 'Test Duration (hr)', getter: s => s.fields.test_duration },
    { key: 'test_date', label: 'Test Date', getter: s => s.fields.test_date },
    { key: 'loading_rate', label: 'Loading Rate', getter: s => s.fields.loading_rate },
    { key: 'loading_orientation', label: 'Loading Orient.', getter: s => s.fields.loading_orientation || '—' },
  ];

  // Add result columns dynamically
  const resultColKeys = specimens.length > 0 ? Object.keys(specimens[0].results) : [];

  return (
    <div className="ref-page">
      <div className="ref-header">
        <div>
          <h2 className="ref-title">Test Report</h2>
          <p className="ref-subtitle">ISRM-compliant formatted report — Figures 9 & 10 from Zheng et al. (2014)</p>
        </div>
      </div>

      {/* Test type selector */}
      <div className="calc-toolbar" style={{ marginBottom: 16 }}>
        <div className="form-grid" style={{ gridTemplateColumns: '1fr auto' }}>
          <div className="form-group">
            <label>Select Test Type</label>
            <select value={testType} onChange={e => setTestType(e.target.value)}>
              {TEST_CONFIGS.map(t => (
                <option key={t.key} value={t.key}>{t.key} — {t.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ justifyContent: 'flex-end' }}>
            <div className="report-filename">{fileName}.xml</div>
          </div>
        </div>
      </div>

      {specimens.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">{Icon.chart}</div>
          <h3>No Data for {testType}</h3>
          <p>Enter specimen data in the Data Entry tab first.</p>
        </div>
      ) : (
        <div className="report-container" id="report-print-area">
          {/* Report Title */}
          <div className="report-title-bar">
            <h2>The {config.name} Test of Rock Materials</h2>
            <div className="report-title-sub">ISRM Suggested Method — Electronic Format Report</div>
          </div>

          {/* Apparatus */}
          <ReportSection title="Apparatus Information" items={[
            ['Apparatus Name', apparatus.apparatus_name],
            ['Apparatus Type', apparatus.apparatus_type],
            ['Measuring Span', apparatus.measuring_span],
            ['Calibration Info', apparatus.calibration_info],
          ]} />

          {/* Rock Information */}
          <ReportSection title="Rock Information" items={[
            ['Rock Type', project.rock_type],
            ['Lithology', project.lithology],
            ['Formation Code', project.formation_code],
            ['Weathering & Alteration', project.weathering_alteration],
          ]} />

          {/* Sample Source */}
          <ReportSection title="Sample Source" items={[
            ['Project Name', project.project_name],
            ['Project Site', project.project_site],
            ['Orientation', project.orientation],
            ['Sample Date', project.sample_date],
            ['Sampling Method', project.sampling_method],
            ['No. of Specimens', specimens.length],
            ...(project.geo_mode === 'drillhole'
              ? [['Drillhole ID', project.drillhole_id], ['DH Position', project.down_hole_position]]
              : [['X-coord', project.x_coord], ['Y-coord', project.y_coord], ['Z-coord', project.z_coord]]),
          ]} />

          {/* Specimen Results — Full Table per Fig. 9 */}
          <div className="report-section">
            <div className="report-section-title">Specimen Results</div>
            <div className="results-table-wrap">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>#</th>
                    {reportColumns.map(c => <th key={c.key}>{c.label}</th>)}
                    {resultColKeys.map(k => {
                      const lbl = getResultLabel(config, k);
                      return (
                        <th key={k} style={k === config.primary.k ? { color: config.color } : {}}>
                          <div style={{ lineHeight: 1.2 }}>
                            <div style={{ fontSize: '0.75em', opacity: 0.7 }}>{lbl.name}</div>
                            <div style={{ fontWeight: 700 }}>{lbl.symbol}</div>
                          </div>
                        </th>
                      );
                    })}
                    <th>Failure Type</th>
                    <th>Modulus Method</th>
                    <th>Axial Level</th>
                  </tr>
                </thead>
                <tbody>
                  {specimens.map((s, i) => (
                    <tr key={s.id || i}>
                      <td>{i + 1}</td>
                      {reportColumns.map(c => (
                        <td key={c.key}>{c.getter(s) ?? '—'}</td>
                      ))}
                      {resultColKeys.map(k => (
                        <td key={k} style={k === config.primary.k ? { color: config.color, fontWeight: 700 } : {}}>
                          {s.results[k] ?? '—'}
                        </td>
                      ))}
                      <td>{s.fields.failure_type || s.fields.failure_mode || '—'}</td>
                      <td>{s.fields.modulus_method || '—'}</td>
                      <td>{s.fields.axial_level ? `${s.fields.axial_level}%` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Failure Photos & Stress-Strain Curves */}
          {specimens.some(s => s.image_data) && (
            <div className="report-section">
              <div className="report-section-title">Failure Pictures & Stress-Strain Curves</div>
              <div className="report-images-grid">
                {specimens.filter(s => s.image_data).map((s, i) => (
                  <div className="report-image-card" key={s.id || i}>
                    <img src={s.image_data} alt={`Specimen ${s.specimen_no}`} />
                    <div className="report-image-label">
                      {s.specimen_no} — {s.image_type || 'Photo'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Administrative Information */}
          <ReportSection title="Administrative Information" items={[
            ['Tested By', project.tested_by],
            ['Lab Name', project.lab_name],
            ['Email', project.email],
            ['Checked By', project.checked_by],
            ['Test Method', `ISRM Suggested Method — ${config.name}`],
            ['Accrediting Body', project.accrediting_body],
            ['Remarks', project.remarks],
          ]} />
        </div>
      )}

      {/* Export Buttons */}
      {specimens.length > 0 && (
        <div className="export-bar no-print" style={{ marginTop: 16 }}>
          <button className="btn btn-icon" onClick={() => downloadFile(api.exportCSV(testType), testType)}>{Icon.download}<span>CSV</span></button>
          <button className="btn btn-icon" onClick={() => downloadFile(api.exportXML(testType), testType)}>{Icon.fileCode}<span>XML (ISRM)</span></button>
          {testType === 'UCS' && <button className="btn btn-icon" onClick={() => downloadFile(api.exportAGS(testType), testType)}>{Icon.fileText}<span>AGS4NZ</span></button>}
          <button className="btn btn-icon" onClick={() => downloadFile(api.exportExcel(testType), testType)}>{Icon.table}<span>Excel</span></button>
          <button className="btn btn-icon" onClick={() => window.print()}>{Icon.printer}<span>Print</span></button>
        </div>
      )}
    </div>
  );
}

function ReportSection({ title, items }) {
  return (
    <div className="report-section">
      <div className="report-section-title">{title}</div>
      <div className="report-section-grid">
        {items.map(([label, value], i) => (
          <div className="report-field" key={i}>
            <span className="report-field-label">{label}</span>
            <span className="report-field-value">{value || '—'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
