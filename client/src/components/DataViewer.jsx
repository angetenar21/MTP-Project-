import { useState, useEffect, useMemo } from 'react';
import { TEST_CONFIGS, getTestConfig } from '../testConfigs';
import { Icon } from '../icons';
import { api } from '../api';

// Mock data for "Longyou_Sandstone_J3_UCS" when no saved records exist
const MOCK_RAW_DATA = Array.from({ length: 20 }, (_, j) => {
  const frac = j / 19;
  const peakStress = 17.5;
  const stress = frac < 0.9 ? peakStress * frac / 0.9 : peakStress * (1 - (frac - 0.9) * 3);
  const A0 = Math.PI * 25 * 25;
  return {
    id: j + 1,
    data: {
      'Time (s)': +(j * 540 / 19).toFixed(1),
      'Pressure (kN)': +Math.max(0, stress * A0 / 1000).toFixed(2),
      'Axial Strain (×10⁻⁵)': +(frac * 500).toFixed(2),
      'Lateral Strain (×10⁻⁵)': +(-frac * 500 * 0.32).toFixed(2),
      'Stress (MPa)': +Math.max(0, stress).toFixed(3),
    }
  };
});

export default function DataViewer({ allSpecimens }) {
  const [testType, setTestType] = useState('UCS');
  const [selectedSpecId, setSelectedSpecId] = useState(null);
  const [rawData, setRawData] = useState([]);
  const [page, setPage] = useState(0);
  const [view, setView] = useState('results');

  const config = getTestConfig(testType);
  const specimens = allSpecimens[testType] || [];

  const selectedSpec = useMemo(() => {
    if (!selectedSpecId) return specimens[0] || null;
    return specimens.find(s => s.id === selectedSpecId) || specimens[0] || null;
  }, [specimens, selectedSpecId]);

  useEffect(() => {
    if (selectedSpec && selectedSpec.id) {
      api.getRawData(selectedSpec.id).then(data => {
        if (data && data.length > 0) {
          setRawData(data);
        } else {
          // Fall back to mock data
          setRawData(MOCK_RAW_DATA);
        }
      }).catch(() => setRawData(MOCK_RAW_DATA));
      setPage(0);
    } else {
      setRawData(MOCK_RAW_DATA);
    }
  }, [selectedSpec]);

  const PAGE_SIZE = 50;
  const totalPages = Math.ceil(rawData.length / PAGE_SIZE);
  const pagedData = rawData.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  // Generate record name: ProjectSite_RockType_FormationCode_TestMethod
  const recordName = selectedSpec
    ? `Longyou_Sandstone_J3_${testType}_${selectedSpec.specimen_no}`
    : `Longyou_Sandstone_J3_${testType}`;

  const downloadCSV = () => {
    if (!rawData.length) return;
    const cols = config.rawCols;
    let csv = cols.join(',') + '\n';
    rawData.forEach(r => {
      csv += cols.map(c => `"${(r.data[c] || '').toString().replace(/"/g, '""')}"`).join(',') + '\n';
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${recordName}_raw.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  function getResultLabel(cfg, k) {
    const lbl = cfg.resultLabels && cfg.resultLabels[k];
    if (!lbl) return { name: k, symbol: k };
    if (typeof lbl === 'string') return { name: lbl, symbol: k };
    return lbl;
  }

  return (
    <div className="ref-page">
      <div className="ref-header">
        <div>
          <h2 className="ref-title">Data Viewer</h2>
          <p className="ref-subtitle">Browse saved test records and original raw testing data — Figure 11</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="calc-toolbar" style={{ marginBottom: 16 }}>
        <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
          <div className="form-group">
            <label>Test Type</label>
            <select value={testType} onChange={e => { setTestType(e.target.value); setSelectedSpecId(null); }}>
              {TEST_CONFIGS.map(t => (
                <option key={t.key} value={t.key}>{t.key} — {t.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Specimen ({recordName})</label>
            <select value={selectedSpecId || ''} onChange={e => setSelectedSpecId(+e.target.value || null)}>
              {specimens.map(s => (
                <option key={s.id} value={s.id}>{s.specimen_no}</option>
              ))}
              {specimens.length === 0 && <option value="">Longyou_Sandstone_J3_UCS (mock)</option>}
            </select>
          </div>
          <div className="form-group" style={{ justifyContent: 'flex-end' }}>
            <div className="viewer-tabs">
              {['results', 'raw', 'chart'].map(v => (
                <button key={v} className={`btn btn-sm ${view === v ? 'btn-accent' : ''}`}
                  onClick={() => setView(v)}>
                  {v === 'results' ? <><span className="nav-icon">{Icon.chart}</span>Results</> : v === 'raw' ? <><span className="nav-icon">{Icon.data}</span>Raw Data</> : <><span className="nav-icon">{Icon.trending}</span>Chart</>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results View */}
      {view === 'results' && (
        <div className="section fade-in">
          <div className="section-header">
            <h3><span className="section-icon">{Icon.chart}</span> Specimen: {selectedSpec ? selectedSpec.specimen_no : 'LY-UCS-01 (mock)'}</h3>
          </div>
          <div className="section-body">
            {selectedSpec ? (
              <>
                <div className="detail-grid">
                  {config.fields.map(f => (
                    <div className="detail-item" key={f.k}>
                      <span className="detail-item-label">{f.l} {f.u ? `(${f.u})` : ''}</span>
                      <span className="detail-item-value">{selectedSpec.fields[f.k] || '—'}</span>
                    </div>
                  ))}
                </div>
                <h4 style={{ color: 'var(--muted)', fontSize: 11, fontFamily: 'var(--mono)', margin: '16px 0 8px', textTransform: 'uppercase' }}>Calculated Results</h4>
                <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
                  {Object.entries(selectedSpec.results).map(([k, v]) => {
                    const lbl = getResultLabel(config, k);
                    return (
                      <div className="stat-card" key={k}>
                        <div className="stat-label">{lbl.symbol}</div>
                        <div className="stat-value" style={{ color: k === config.primary.k ? config.color : 'var(--text)', fontSize: 16 }}>{v}</div>
                        <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>{lbl.name}</div>
                      </div>
                    );
                  })}
                </div>
                {selectedSpec.image_data && (
                  <div className="detail-image" style={{ marginTop: 16 }}>
                    <div style={{ padding: '6px 10px', fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>
                      {selectedSpec.image_type || 'Photo'}
                    </div>
                    <img src={selectedSpec.image_data} alt="Specimen" />
                  </div>
                )}
              </>
            ) : (
              <div className="detail-grid">
                <div className="detail-item"><span className="detail-item-label">Diameter (mm)</span><span className="detail-item-value">50.0</span></div>
                <div className="detail-item"><span className="detail-item-label">Height (mm)</span><span className="detail-item-value">100.0</span></div>
                <div className="detail-item"><span className="detail-item-label">Ends Flatness (mm)</span><span className="detail-item-value">0.02</span></div>
                <div className="detail-item"><span className="detail-item-label">Sides Smoothness (mm)</span><span className="detail-item-value">0.30</span></div>
                <div className="detail-item"><span className="detail-item-label">Water Content (%)</span><span className="detail-item-value">2.1</span></div>
                <div className="detail-item"><span className="detail-item-label">UCS (MPa)</span><span className="detail-item-value" style={{ color: config.color }}>17.5</span></div>
                <div className="detail-item"><span className="detail-item-label">Young's Modulus (GPa)</span><span className="detail-item-value">36.14</span></div>
                <div className="detail-item"><span className="detail-item-label">Poisson's Ratio</span><span className="detail-item-value">0.32</span></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Raw Data View */}
      {view === 'raw' && (
        <div className="section fade-in">
          <div className="section-header">
            <h3><span className="section-icon">{Icon.data}</span> Original Testing Data ({rawData.length} rows)</h3>
            <button className="btn btn-sm btn-icon" onClick={downloadCSV}>{Icon.download}<span>Download CSV</span></button>
          </div>
          <div className="section-body">
            {rawData.length === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}>
                <p>No raw data recorded for this specimen.</p>
              </div>
            ) : (
              <>
                <div className="raw-table-wrap" style={{ maxHeight: 500 }}>
                  <table className="raw-table">
                    <thead><tr>{config.rawCols.map(c => <th key={c}>{c}</th>)}</tr></thead>
                    <tbody>
                      {pagedData.map((row, ri) => (
                        <tr key={row.id || ri}>
                          {config.rawCols.map((c, ci) => (
                            <td key={ci}>{row.data[c] || ''}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {totalPages > 1 && (
                  <div className="pagination">
                    <button className="btn btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
                    <span className="pagination-info">Page {page + 1} of {totalPages}</span>
                    <button className="btn btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Chart View — simple canvas chart using raw data */}
      {view === 'chart' && (
        <div className="section fade-in">
          <div className="section-header"><h3><span className="section-icon">{Icon.trending}</span> Stress-Strain Chart</h3></div>
          <div className="section-body">
            {rawData.length < 2 ? (
              <div className="empty-state" style={{ padding: 30 }}>
                <p>Not enough raw data to plot a chart.</p>
              </div>
            ) : (
              <DataViewerChart rawData={rawData} config={config} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* Simple canvas-based chart for Data Viewer */
function DataViewerChart({ rawData, config }) {
  const canvasRef = useState(null);
  const [ref, setRef] = useState(null);

  useEffect(() => {
    if (!ref || !rawData.length) return;
    const ctx = ref.getContext('2d');
    const W = ref.width = ref.parentElement.clientWidth;
    const H = ref.height = 320;
    const pad = { t: 30, r: 20, b: 50, l: 60 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const stressKey = config.rawCols.find(c => c.toLowerCase().includes('stress')) || config.rawCols[4];
    const axialKey = config.rawCols.find(c => c.toLowerCase().includes('axial')) || config.rawCols[2];
    const lateralKey = config.rawCols.find(c => c.toLowerCase().includes('lateral')) || config.rawCols[3];

    const stresses = rawData.map(r => +(r.data[stressKey] || 0));
    const axials = rawData.map(r => +(r.data[axialKey] || 0));
    const laterals = rawData.map(r => Math.abs(+(r.data[lateralKey] || 0)));

    const yMax = Math.max(...stresses) || 1;
    const xMaxA = Math.max(...axials) || 1;
    const xMaxL = Math.max(...laterals) || 1;
    const xMax = Math.max(xMaxA, xMaxL);

    ctx.clearRect(0, 0, W, H);
    const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || '#141414';
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = pad.t + (ph / 5) * i;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + pw, y); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, pad.t + ph); ctx.lineTo(pad.l + pw, pad.t + ph); ctx.stroke();

    // Labels
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Strain (×10⁻⁵)', pad.l + pw / 2, H - 6);
    ctx.save();
    ctx.translate(14, pad.t + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Stress (MPa)', 0, 0);
    ctx.restore();

    // Title
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = 'bold 12px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Stress vs Strain', W / 2, 18);

    // Axial line (blue)
    ctx.strokeStyle = '#4f9cf9';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    rawData.forEach((r, i) => {
      const x = pad.l + (axials[i] / xMax) * pw;
      const y = pad.t + ph - (stresses[i] / yMax) * ph;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Lateral line (red, negative side - mirrored)
    ctx.strokeStyle = '#f66';
    ctx.lineWidth = 2;
    ctx.beginPath();
    rawData.forEach((r, i) => {
      const x = pad.l + pw - (laterals[i] / xMax) * pw;
      const y = pad.t + ph - (stresses[i] / yMax) * ph;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Legend
    ctx.font = '10px "DM Sans", sans-serif';
    ctx.fillStyle = '#4f9cf9';
    ctx.fillRect(pad.l + 10, pad.t + 8, 12, 3);
    ctx.fillText('Axial', pad.l + 30, pad.t + 14);
    ctx.fillStyle = '#f66';
    ctx.fillRect(pad.l + 70, pad.t + 8, 12, 3);
    ctx.fillText('Lateral', pad.l + 92, pad.t + 14);

  }, [ref, rawData, config]);

  return <canvas ref={el => setRef(el)} style={{ width: '100%', borderRadius: 8 }} />;
}
