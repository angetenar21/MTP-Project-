import { useState, useRef, useCallback, useEffect } from 'react';
import { TEST_CONFIGS, getTestConfig } from '../testConfigs';
import { Icon } from '../icons';

const PI = Math.PI;

function parseCSV(text) {
  const lines = text.trim().split('\n').filter(l => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const sep = lines[0].includes('\t') ? '\t' : ',';
  const headers = lines[0].split(sep).map(h => h.trim().replace(/^"|"$/g, ''));
  const rows = lines.slice(1).map(line => {
    const vals = line.split(sep).map(v => v.trim().replace(/^"|"$/g, ''));
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
    return obj;
  });
  return { headers, rows };
}

function StressStrainChart({ data, xKey, yKey, title }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data.length) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.parentElement.clientWidth;
    const H = canvas.height = 300;
    const pad = { t: 30, r: 20, b: 50, l: 60 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const xs = data.map(d => +d[xKey] || 0);
    const ys = data.map(d => +d[yKey] || 0);
    const xMin = Math.min(...xs), xMax = Math.max(...xs) || 1;
    const yMin = Math.min(0, ...ys), yMax = Math.max(...ys) || 1;

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || '#141414';
    ctx.fillRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = pad.t + (ph / 5) * i;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + pw, y); ctx.stroke();
    }
    for (let i = 0; i <= 5; i++) {
      const x = pad.l + (pw / 5) * i;
      ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + ph); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, pad.t + ph); ctx.lineTo(pad.l + pw, pad.t + ph); ctx.stroke();

    // Axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px "Space Mono", monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i <= 5; i++) {
      const val = xMin + (xMax - xMin) * (i / 5);
      ctx.fillText(val.toFixed(1), pad.l + (pw / 5) * i, pad.t + ph + 16);
    }
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const val = yMax - (yMax - yMin) * (i / 5);
      ctx.fillText(val.toFixed(1), pad.l - 6, pad.t + (ph / 5) * i + 4);
    }

    // Axis titles
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '11px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(xKey, pad.l + pw / 2, H - 6);
    ctx.save();
    ctx.translate(14, pad.t + ph / 2);
    ctx.rotate(-PI / 2);
    ctx.fillText(yKey, 0, 0);
    ctx.restore();

    // Title
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = 'bold 12px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title || 'Stress-Strain Curve', W / 2, 18);

    // Data line
    if (data.length > 1) {
      const grad = ctx.createLinearGradient(pad.l, pad.t, pad.l + pw, pad.t + ph);
      grad.addColorStop(0, '#4f9cf9');
      grad.addColorStop(1, '#7b5ea7');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = pad.l + ((+d[xKey] || 0) - xMin) / (xMax - xMin) * pw;
        const y = pad.t + ph - ((+d[yKey] || 0) - yMin) / (yMax - yMin) * ph;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Area fill
      const lastX = pad.l + ((+data[data.length - 1][xKey] || 0) - xMin) / (xMax - xMin) * pw;
      ctx.lineTo(lastX, pad.t + ph);
      const firstX = pad.l + ((+data[0][xKey] || 0) - xMin) / (xMax - xMin) * pw;
      ctx.lineTo(firstX, pad.t + ph);
      ctx.closePath();
      const areaGrad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ph);
      areaGrad.addColorStop(0, 'rgba(79,156,249,0.15)');
      areaGrad.addColorStop(1, 'rgba(79,156,249,0.01)');
      ctx.fillStyle = areaGrad;
      ctx.fill();
    }
  }, [data, xKey, yKey, title]);

  return (
    <div className="chart-container">
      <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 8 }} />
    </div>
  );
}

export default function CalculationsEngine() {
  const [testType, setTestType] = useState('UCS');
  const [rawText, setRawText] = useState('');
  const [parsed, setParsed] = useState(null);
  const [results, setResults] = useState(null);
  const [dims, setDims] = useState({ diameter: '', height: '', thickness: '' });
  const fileRef = useRef();

  const config = getTestConfig(testType);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setRawText(ev.target.result);
      const p = parseCSV(ev.target.result);
      setParsed(p);
      setResults(null);
    };
    reader.readAsText(file);
  };

  const runCalc = useCallback(() => {
    if (!parsed || !parsed.rows.length) return;
    const rows = parsed.rows;
    const D = +dims.diameter || 50;
    const H = +dims.height || 100;
    const t = +dims.thickness || 27;
    const A0 = PI * (D / 2) ** 2;

    // Try to find columns
    const findCol = (keywords) => {
      return parsed.headers.find(h => keywords.some(k => h.toLowerCase().includes(k))) || null;
    };
    const stressCol = findCol(['stress', 'mpa']);
    const axialCol = findCol(['axial', 'strain']);
    const lateralCol = findCol(['lateral', 'diametric', 'circumferential']);
    const pressureCol = findCol(['pressure', 'load', 'force', 'kn']);
    const timeCol = findCol(['time']);

    const stresses = rows.map(r => +(r[stressCol] || 0));
    const axials = rows.map(r => +(r[axialCol] || 0));
    const laterals = rows.map(r => +(r[lateralCol] || 0));
    const pressures = rows.map(r => +(r[pressureCol] || 0));

    const maxStress = Math.max(...stresses);
    const maxPressure = Math.max(...pressures);
    const ucs = maxStress > 0 ? maxStress : (A0 > 0 ? (maxPressure * 1000) / A0 : 0);

    // Young's modulus: slope at ~50% stress
    let E = 0;
    const halfStress = ucs / 2;
    const idx50 = stresses.findIndex(s => s >= halfStress);
    if (idx50 > 1 && axials[idx50] !== axials[idx50 - 2]) {
      E = (stresses[idx50] - stresses[idx50 - 2]) / (axials[idx50] - axials[idx50 - 2]);
    }

    // Poisson's ratio at ~50%
    let nu = 0;
    if (idx50 > 1 && axials[idx50] !== axials[idx50 - 2]) {
      const dLat = Math.abs(laterals[idx50] - laterals[idx50 - 2]);
      const dAx = Math.abs(axials[idx50] - axials[idx50 - 2]);
      nu = dAx > 0 ? dLat / dAx : 0;
    }

    const calcResults = {
      A0: +A0.toFixed(2),
      UCS: +ucs.toFixed(3),
      E: +Math.abs(E).toFixed(3),
      nu: +nu.toFixed(4),
      maxPressure: +maxPressure.toFixed(3),
      dataPoints: rows.length,
    };

    // Tensile (Brazilian)
    if (testType === 'TST') {
      const maxP = maxPressure;
      calcResults.sigma_t = +((2 * maxP * 1000) / (PI * D * t)).toFixed(3);
    }

    // Point Load
    if (testType === 'PLT') {
      const De = D || 50;
      const Is = maxPressure > 0 ? (maxPressure * 1000) / (De * De) : 0;
      const F = Math.pow(De / 50, 0.45);
      calcResults.Is = +Is.toFixed(4);
      calcResults.Is50 = +(Is * F).toFixed(4);
    }

    setResults(calcResults);
  }, [parsed, dims, testType]);

  return (
    <div className="ref-page">
      <div className="ref-header">
        <div>
          <h2 className="ref-title">Calculations Engine</h2>
          <p className="ref-subtitle">Upload raw testing machine data — auto-calculate ISRM parameters</p>
        </div>
      </div>

      {/* Test type selector + specimen dims */}
      <div className="calc-toolbar">
        <div className="form-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
          <div className="form-group">
            <label>Test Method</label>
            <select value={testType} onChange={e => setTestType(e.target.value)}>
              {TEST_CONFIGS.map(t => <option key={t.key} value={t.key}>{t.key} — {t.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Diameter (mm)</label>
            <input type="number" value={dims.diameter} onChange={e => setDims(p => ({ ...p, diameter: e.target.value }))} placeholder="50.0" />
          </div>
          <div className="form-group">
            <label>Height (mm)</label>
            <input type="number" value={dims.height} onChange={e => setDims(p => ({ ...p, height: e.target.value }))} placeholder="100.0" />
          </div>
          <div className="form-group">
            <label>Thickness (mm)</label>
            <input type="number" value={dims.thickness} onChange={e => setDims(p => ({ ...p, thickness: e.target.value }))} placeholder="27.0" />
          </div>
          <div className="form-group" style={{ justifyContent: 'flex-end' }}>
            <input ref={fileRef} type="file" accept=".csv,.txt,.tsv" onChange={handleFile} style={{ display: 'none' }} />
            <button className="btn btn-accent btn-icon" onClick={() => fileRef.current.click()}>{Icon.upload}<span>Upload Data File</span></button>
          </div>
        </div>
      </div>

      {/* Formula */}
      {config && <div className="formula-bar" style={{ margin: '0 0 16px' }}>{config.formula}</div>}

      {/* Parsed data preview */}
      {parsed && parsed.rows.length > 0 && (
        <div className="section" style={{ marginBottom: 16 }}>
          <div className="section-header"><h3><span className="section-icon">{Icon.data}</span> Raw Data Preview ({parsed.rows.length} rows)</h3></div>
          <div className="section-body">
            <div className="raw-table-wrap" style={{ maxHeight: 250 }}>
              <table className="raw-table">
                <thead><tr>{parsed.headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {parsed.rows.slice(0, 50).map((r, i) => (
                    <tr key={i}>{parsed.headers.map(h => <td key={h}>{r[h]}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            {parsed.rows.length > 50 && <div style={{ padding: 8, fontSize: 11, color: 'var(--muted)' }}>Showing first 50 of {parsed.rows.length} rows</div>}
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <button className="btn btn-accent btn-icon" onClick={runCalc}>{Icon.calc}<span>Run Calculations</span></button>
            </div>
          </div>
        </div>
      )}

      {/* Chart */}
      {parsed && parsed.rows.length > 1 && (() => {
        const axialCol = parsed.headers.find(h => h.toLowerCase().includes('axial') || h.toLowerCase().includes('strain')) || parsed.headers[2];
        const stressCol = parsed.headers.find(h => h.toLowerCase().includes('stress') || h.toLowerCase().includes('mpa')) || parsed.headers[4];
        return axialCol && stressCol ? (
          <div className="section" style={{ marginBottom: 16 }}>
            <div className="section-header"><h3><span className="section-icon">{Icon.trending}</span> Stress-Strain Curve</h3></div>
            <div className="section-body">
              <StressStrainChart data={parsed.rows} xKey={axialCol} yKey={stressCol} title={`${testType} — Stress vs Strain`} />
            </div>
          </div>
        ) : null;
      })()}

      {/* Results */}
      {results && (
        <div className="section fade-in">
          <div className="section-header"><h3><span className="section-icon">{Icon.chart}</span> Calculated Results</h3></div>
          <div className="section-body">
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
              {Object.entries(results).map(([k, v]) => (
                <div className="stat-card" key={k}>
                  <div className="stat-label">{k}</div>
                  <div className="stat-value" style={{ color: 'var(--accent)', fontSize: 16 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!parsed && (
        <div className="empty-state">
          <div className="empty-icon">{Icon.calc}</div>
          <h3>Upload Testing Machine Data</h3>
          <p>Upload a CSV or TXT file with columns: Time, Pressure, Axial Strain, Lateral Strain, Stress. The system will parse the data, plot stress-strain curves, and auto-calculate all ISRM parameters.</p>
        </div>
      )}
    </div>
  );
}
