import { useState, useEffect, useMemo, useRef } from 'react';
import { TEST_CONFIGS, getTestConfig } from '../testConfigs';
import { Icon } from '../icons';
import { api } from '../api';

function generateMockData(config) {
  const cols = config.rawCols || [];
  const key = config.key;
  return Array.from({ length: 25 }, (_, j) => {
    const frac = j / 24;
    const data = {};
    if (key === 'UCS' || key === 'CSS' || key === 'YMP' || key === 'TXC' || key === 'TST') {
      const peak = key === 'TXC' ? 85 : key === 'TST' ? 8.5 : 45;
      const s = frac < 0.85 ? peak * frac / 0.85 : peak * Math.max(0, 1 - (frac - 0.85) * 4);
      data[cols[0]] = +(j * 20).toFixed(1);
      data[cols[1]] = +(Math.max(0, s * Math.PI * 27 * 27 / 1000)).toFixed(2);
      data[cols[2]] = +(frac * 450).toFixed(2);
      data[cols[3]] = +(-frac * 450 * 0.28).toFixed(2);
      data[cols[4]] = +Math.max(0, s).toFixed(3);
    } else if (key === 'SHR') {
      const tau = frac < 0.6 ? 12 * frac / 0.6 : 12 * Math.max(0.3, 1 - (frac - 0.6) * 1.2);
      data[cols[0]] = +(j * 15).toFixed(1);
      data[cols[1]] = +(frac * 0.3).toFixed(3);
      data[cols[2]] = +(frac * 5).toFixed(2);
      data[cols[3]] = +(5.0).toFixed(2);
      data[cols[4]] = +tau.toFixed(3);
    } else if (key === 'FRT') {
      const ld = frac < 0.4 ? 4.5 * frac / 0.4 : 4.5 * Math.max(0, 1 - (frac - 0.4) * 1.2);
      data[cols[0]] = +(j * 10).toFixed(1);
      data[cols[1]] = +Math.max(0, ld).toFixed(3);
      data[cols[2]] = +(frac * 1.2).toFixed(3);
      data[cols[3]] = +(frac * 0.8).toFixed(3);
    } else if (key === 'SWL') {
      data[cols[0]] = +(j * 3600).toFixed(0);
      data[cols[1]] = +(200 * (1 - Math.exp(-frac * 3))).toFixed(2);
    } else {
      cols.forEach((c, idx) => {
        if (c.toLowerCase().includes('time')) data[c] = +(j * 5).toFixed(1);
        else data[c] = +(frac * (20 + idx * 10)).toFixed(2);
      });
    }
    return { id: j + 1, data };
  });
}

export default function DataViewer({ allSpecimens }) {
  const [testType, setTestType] = useState('UCS');
  const [selectedSpecId, setSelectedSpecId] = useState(null);
  const [rawData, setRawData] = useState([]);
  const [page, setPage] = useState(0);
  const [view, setView] = useState('results');

  const config = getTestConfig(testType);
  const specimens = useMemo(() => allSpecimens[testType] || [], [allSpecimens, testType]);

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
          setRawData(generateMockData(config));
        }
        setPage(0);
      }).catch(() => { setRawData(generateMockData(config)); setPage(0); });
    } else {
      setRawData(generateMockData(config));
      setPage(0);
    }
  }, [selectedSpec, config]);

  const PAGE_SIZE = 50;
  const totalPages = Math.ceil(rawData.length / PAGE_SIZE);
  const pagedData = rawData.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const recordName = selectedSpec
    ? `Longyou_Sandstone_J3_${testType}_${selectedSpec.specimen_no}`
    : `Longyou_Sandstone_J3_${testType}`;

  const downloadCSV = () => {
    if (!rawData.length) return;
    const cols = config.rawCols;
    let csv = cols.join(',') + '\n';
    rawData.forEach(r => {
      csv += cols.map(c => `"${(r.data[c] !== undefined && r.data[c] !== null ? r.data[c] : '').toString().replace(/"/g, '""')}"`).join(',') + '\n';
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
              {specimens.length === 0 && <option value="">Demo Mode (mock data)</option>}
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
            <h3><span className="section-icon">{Icon.chart}</span> Specimen: {selectedSpec ? selectedSpec.specimen_no : `Demo ${testType} Specimen`}</h3>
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
              <div className="empty-state" style={{ padding: 30 }}>
                <p>No real records exist for this test type. To see proper results, create a test record in the "Calculations" section.</p>
                <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', textAlign: 'left', width: '100%', maxWidth: '400px' }}>
                  {config.fields.slice(0, 4).map(f => (
                    <div className="detail-item" key={f.k}><span className="detail-item-label">{f.l}</span><span className="detail-item-value">{f.ph || '—'}</span></div>
                  ))}
                </div>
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
                            <td key={ci}>{row.data[c] !== undefined && row.data[c] !== null ? row.data[c] : ''}</td>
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

      {/* Chart View */}
      {view === 'chart' && (
        <div className="section fade-in">
          <div className="section-header"><h3><span className="section-icon">{Icon.trending}</span> {config.name} Chart</h3></div>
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

function DataViewerChart({ rawData, config }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !rawData.length) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.parentElement.clientWidth;
    const cssH = 380;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    ctx.scale(dpr, dpr);
    const W = cssW;
    const H = cssH;
    const pad = { t: 44, r: 30, b: 62, l: 72 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const cols = config.rawCols;
    const key = config.key;
    let lines, xLabel, yLabel, title;

    if (key === 'UCS' || key === 'CSS' || key === 'YMP' || key === 'TXC' || key === 'TST') {
      xLabel = 'Strain (×10⁻⁵)'; yLabel = 'Stress (MPa)';
      title = config.name + ' — Stress vs Strain';
      lines = [
        { label: 'Axial', color: '#4f9cf9', xKey: cols[2], yKey: cols[4] },
        { label: 'Lateral', color: '#f66', xKey: cols[3], yKey: cols[4] }
      ];
    } else if (key === 'SHR') {
      xLabel = 'Shear Displacement (mm)'; yLabel = 'Stress (MPa)';
      title = 'Shear & Normal Stress vs Displacement';
      lines = [
        { label: 'Shear τ', color: '#f66', xKey: cols[2], yKey: cols[4] },
        { label: 'Normal σ', color: '#3ecf8e', xKey: cols[2], yKey: cols[3] }
      ];
    } else if (key === 'FRT') {
      xLabel = 'Displacement (mm)'; yLabel = 'Load (kN)';
      title = 'Fracture Toughness — Load vs Displacement';
      lines = [
        { label: 'CMOD', color: '#f97316', xKey: cols[2], yKey: cols[1] },
        { label: 'Disp', color: '#4f9cf9', xKey: cols[3], yKey: cols[1] }
      ];
    } else if (key === 'SWL') {
      xLabel = 'Time (s)'; yLabel = 'Strain (×10⁻⁵)';
      title = 'Swelling Strain over Time';
      lines = [{ label: 'Strain', color: '#6ee7b7', xKey: cols[0], yKey: cols[1] }];
    } else if (key === 'PLT') {
      xLabel = 'Time (s)'; yLabel = 'Load (kN)';
      title = 'Point Load — Load vs Time';
      lines = [{ label: 'Load', color: '#f6a623', xKey: cols[0], yKey: cols[1] }];
    } else if (key === 'IHI') {
      xLabel = 'Penetration (mm)'; yLabel = 'Load (kN)';
      title = 'Indentation — Load vs Penetration';
      lines = [{ label: 'Load', color: '#e879f9', xKey: cols[2], yKey: cols[1] }];
    } else if (key === 'BPS') {
      xLabel = 'Displacement (mm)'; yLabel = 'Load (kN)';
      title = 'Block Punch — Load vs Displacement';
      lines = [{ label: 'Load', color: '#facc15', xKey: cols[2], yKey: cols[1] }];
    } else {
      xLabel = cols[0]; yLabel = cols[1] || cols[0];
      title = config.name;
      lines = [{ label: 'Data', color: config.color || '#4f9cf9', xKey: cols[0], yKey: cols[1] || cols[0] }];
    }

    // Compute data bounds
    let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
    lines.forEach(line => {
      rawData.forEach(r => {
        const xv = +(r.data[line.xKey] ?? 0);
        const yv = +(r.data[line.yKey] ?? 0);
        if (xv < xMin) xMin = xv;
        if (xv > xMax) xMax = xv;
        if (yv < yMin) yMin = yv;
        if (yv > yMax) yMax = yv;
      });
    });
    if (xMax === xMin) { xMin -= 1; xMax += 1; }
    if (yMax === yMin) { yMin -= 1; yMax += 1; }
    const xMar = (xMax - xMin) * 0.06;
    const yMar = (yMax - yMin) * 0.06;
    xMin -= xMar; xMax += xMar;
    yMin -= yMar; yMax += yMar;

    // Smart tick formatter
    function fmt(v) {
      const a = Math.abs(v);
      if (a === 0) return '0';
      if (a >= 1000) return v.toFixed(0);
      if (a >= 10) return v.toFixed(1);
      if (a >= 1) return v.toFixed(2);
      return v.toFixed(3);
    }

    // Read theme colors
    const cs = getComputedStyle(document.documentElement);
    const themeBg = cs.getPropertyValue('--surface').trim() || '#141414';
    const themeText = cs.getPropertyValue('--text').trim() || '#e2e8f0';
    const themeMuted = cs.getPropertyValue('--muted').trim() || '#888';
    const themeBorder = cs.getPropertyValue('--border').trim() || '#333';

    // Background
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = themeBg;
    ctx.fillRect(0, 0, W, H);

    // Grid + Y ticks
    ctx.strokeStyle = themeBorder + '44';
    ctx.lineWidth = 1;
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillStyle = themeMuted;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const yN = 6;
    for (let i = 0; i <= yN; i++) {
      const y = pad.t + (ph / yN) * i;
      const val = yMax - ((yMax - yMin) / yN) * i;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + pw, y); ctx.stroke();
      ctx.fillText(fmt(val), pad.l - 8, y);
    }

    // X ticks
    const xN = Math.min(8, Math.floor(pw / 80));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= xN; i++) {
      const x = pad.l + (pw / xN) * i;
      const val = xMin + ((xMax - xMin) / xN) * i;
      ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + ph); ctx.stroke();
      ctx.fillText(fmt(val), x, pad.t + ph + 6);
    }

    // Axes
    ctx.strokeStyle = themeMuted;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, pad.t + ph);
    ctx.lineTo(pad.l + pw, pad.t + ph);
    ctx.stroke();

    // Axis labels
    ctx.fillStyle = themeMuted;
    ctx.font = '11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(xLabel, pad.l + pw / 2, H - 18);
    ctx.save();
    ctx.translate(16, pad.t + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textBaseline = 'middle';
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();

    // Title
    ctx.fillStyle = themeText;
    ctx.font = 'bold 13px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(title, W / 2, 10);

    // Plot lines
    lines.forEach(line => {
      ctx.strokeStyle = line.color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      let first = true;
      rawData.forEach(r => {
        const xv = +(r.data[line.xKey] ?? 0);
        const yv = +(r.data[line.yKey] ?? 0);
        const x = pad.l + ((xv - xMin) / (xMax - xMin)) * pw;
        const y = pad.t + ph - ((yv - yMin) / (yMax - yMin)) * ph;
        first ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        first = false;
      });
      ctx.stroke();
    });

    // Legend box
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '11px "Space Mono", monospace';
    let lx = pad.l + 12;
    const ly = pad.t + 14;
    lines.forEach(line => {
      ctx.fillStyle = line.color;
      ctx.fillRect(lx, ly - 2, 16, 4);
      ctx.fillStyle = themeMuted;
      ctx.fillText(line.label, lx + 22, ly);
      lx += ctx.measureText(line.label).width + 44;
    });

  }, [rawData, config]);

  return <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 8 }} />;
}
