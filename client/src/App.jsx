import { useState, useCallback, useRef, useEffect } from 'react';
import { TEST_CONFIGS, getTestConfig } from './testConfigs';
import { api } from './api';
import { Icon } from './icons';
import { validateSpecimen, getInfoMessages, getTableColumns, groupFields, getFieldHelper, isRequired } from './validation';
import TestMethodsTable from './components/TestMethodsTable';
import ParameterReference from './components/ParameterReference';
import CalculationsEngine from './components/CalculationsEngine';
import ReportView from './components/ReportView';
import DataViewer from './components/DataViewer';
import './index.css';
import HomePage from './components/HomePage';
import iitkLogo from './assets/iitk-logo.png';
import { MOCK_SPECIMENS } from './data/mockSpecimens';

const NAV_TABS = [
  { key: 'home', label: 'Home', icon: 'box' },
  { key: 'methods', label: 'Test Methods', icon: 'list' },
  { key: 'params', label: 'Parameters', icon: 'book' },
  { key: 'entry', label: 'Data Entry', icon: 'edit' },
  { key: 'calc', label: 'Calculations', icon: 'calc' },
  { key: 'viewer', label: 'Data Viewer', icon: 'eye' },
  { key: 'report', label: 'Report', icon: 'printer' },
];

/* ===== HEADER ===== */
function Header({ showProject, onToggleProject, theme, onToggleTheme, activePage, onPageChange }) {
  return (
    <header className="header no-print">
      <div className="header-left">
        <img src={iitkLogo} alt="IITK Logo" className="header-logo-img" />
        <div>
          <h1>ISRM Rock Laboratory Testing System</h1>
          <div className="header-subtitle">Digital Rock Mechanics Testing — ISRM Suggested Methods 2014</div>
        </div>
      </div>
      <div className="header-actions">
        <button className="btn btn-icon" onClick={onToggleTheme} title="Toggle Theme">
          {theme === 'dark' ? Icon.sun : Icon.moon}
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
        <button className="btn" onClick={onToggleProject}>
          {showProject ? '▲' : '▼'} Project Info
        </button>
        <span className="isrm-badge">ISRM 2014</span>
      </div>
    </header>
  );
}

/* ===== TOP NAV BAR ===== */
function TopNav({ activePage, onPageChange }) {
  return (
    <div className="top-nav no-print">
      {NAV_TABS.map(t => (
        <div key={t.key}
          className={`top-nav-item ${activePage === t.key ? 'active' : ''}`}
          onClick={() => onPageChange(t.key)}>
          <span className="nav-icon">{Icon[t.icon]}</span>
          <span>{t.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ===== PROJECT INFO BAR ===== */
function ProjectInfoBar({ show, project, onChange }) {
  const [geoMode, setGeoMode] = useState(project.geo_mode || 'coordinate');
  const upd = (k, v) => onChange({ ...project, [k]: v });
  const Field = ({ label, k, type = 'text', opts, full, ph }) => (
    <div className={`form-group${full ? ' full-width' : ''}`}>
      <label>{label}</label>
      {type === 'select' ? (
        <select value={project[k] || ''} onChange={e => upd(k, e.target.value)}>
          <option value="">— Select —</option>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : type === 'textarea' ? (
        <textarea value={project[k] || ''} onChange={e => upd(k, e.target.value)} placeholder={ph || ''} />
      ) : (
        <input type={type} value={project[k] || ''} onChange={e => upd(k, e.target.value)} placeholder={ph || ''} />
      )}
    </div>
  );
  return (
    <div className={`project-bar ${show ? 'expanded' : 'collapsed'}`}>
      <h3>Project Information</h3>
      <div className="form-grid">
        <Field label="Rock Type" k="rock_type" ph="e.g. Sandstone" />
        <Field label="Lithology" k="lithology" type="textarea" ph="e.g. Contains quartz, feldspar, mica..." />
        <Field label="Formation Code" k="formation_code" ph="e.g. GRW-01" />
        <Field label="Weathering & Alteration" k="weathering_alteration" ph="e.g. Moderate weathering; no alteration" />
        <Field label="Project Name" k="project_name" ph="e.g. Highway Tunnel Investigation" />
        <Field label="Orientation" k="orientation" ph="e.g. Bedding dip 30° NE" />
        <Field label="Sampling Method" k="sampling_method" type="select"
          opts={['Drill hole sampling', 'Outcrop', 'Core', 'Other']} />
        <Field label="Sample Date" k="sample_date" type="date" />
        <Field label="Tested By" k="tested_by" ph="e.g. Test Engineer" />
        <Field label="Checked By" k="checked_by" ph="e.g. Lab Supervisor" />
        <Field label="Lab Name" k="lab_name" ph="e.g. Rock Mechanics Lab" />
        <Field label="Email" k="email" ph="e.g. lab@example.com" />
        <Field label="Accrediting Body" k="accrediting_body" ph="e.g. NABL" />
        <Field label="Remarks" k="remarks" type="textarea" full ph="Any additional notes about the project..." />
      </div>
      <h3 style={{ marginTop: 16 }}>Geographic Location</h3>
      <div className="geo-toggle">
        <button className={geoMode === 'coordinate' ? 'active' : ''}
          onClick={() => { setGeoMode('coordinate'); upd('geo_mode', 'coordinate'); }}>
          Coordinate System
        </button>
        <button className={geoMode === 'drillhole' ? 'active' : ''}
          onClick={() => { setGeoMode('drillhole'); upd('geo_mode', 'drillhole'); }}>
          Drillhole Survey
        </button>
      </div>
      <div className="form-grid three-col">
        {geoMode === 'coordinate' ? (<>
          <Field label="X-coordinate (m)" k="x_coord" type="number" ph="e.g. 345678.5" />
          <Field label="Y-coordinate (m)" k="y_coord" type="number" ph="e.g. 3412056.2" />
          <Field label="Z-coordinate (m)" k="z_coord" type="number" ph="e.g. 1250.0" />
        </>) : (<>
          <Field label="Drillhole ID" k="drillhole_id" ph="e.g. BH-05" />
          <Field label="Down-hole Position (m)" k="down_hole_position" type="number" ph="e.g. 42.5" />
        </>)}
      </div>
    </div>
  );
}

/* ===== TAB BAR ===== */
function TabBar({ active, onSelect, counts }) {
  return (
    <div className="tab-bar no-print">
      {TEST_CONFIGS.map(t => (
        <div key={t.key} className={`tab-item ${active === t.key ? 'active' : ''}`}
          style={active === t.key ? { borderBottomColor: t.color, color: t.color } : {}}
          onClick={() => onSelect(t.key)}
          title={t.name}>
          <span className="tab-label">
            <span className="tab-dot" style={{ background: t.color }} />
            <span style={{ fontWeight: 'bold' }}>{t.key}</span>
            <span style={{ fontSize: '0.85em', opacity: 0.8, marginLeft: '6px', whiteSpace: 'nowrap' }}>- {t.name}</span>
            {(counts[t.key] || 0) > 0 && <span className="tab-count">{counts[t.key]}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ===== APPARATUS SECTION ===== */
function ApparatusSection({ apparatus, onChange }) {
  const [open, setOpen] = useState(false);
  const upd = (k, v) => onChange({ ...apparatus, [k]: v });
  const F = ({ label, k, type = 'text', opts, full, ph, helper }) => (
    <div className={`form-group${full ? ' full-width' : ''}`}>
      <label>{label}</label>
      {type === 'select' ? (
        <select value={apparatus[k] || ''} onChange={e => upd(k, e.target.value)}>
          <option value="">— Select —</option>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={apparatus[k] || ''} onChange={e => upd(k, e.target.value)} placeholder={ph || ''} />
      )}
      {helper && <div className="field-helper">{helper}</div>}
    </div>
  );
  return (
    <div className="section">
      <div className="section-header" onClick={() => setOpen(!open)}>
        <h3><span className="section-icon">{Icon.settings}</span> Apparatus Information</h3>
        <span className={`section-chevron ${open ? 'open' : ''}`}>▼</span>
      </div>
      {open && (
        <div className="section-body">
          <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)', marginBottom: 10, textTransform: 'uppercase' }}>Machine Identification</div>
          <div className="form-grid">
            <F label="Apparatus Name" k="apparatus_name" ph="e.g. Servo-controlled hydraulic testing machine" />
            <F label="Manufacturer" k="manufacturer" ph="e.g. MTS Systems Corporation" />
            <F label="Model / Type" k="apparatus_type" ph="e.g. MTS 815.04" />
            <F label="Serial Number" k="serial_number" ph="e.g. SN-2019-00341"
              helper="Required for ISRM traceability" />
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)', margin: '14px 0 8px', textTransform: 'uppercase' }}>Machine Specifications</div>
          <div className="form-grid">
            <F label="Machine Capacity (kN)" k="machine_capacity" type="number" ph="e.g. 2600"
              helper="Maximum axial load capacity of the frame" />
            <F label="Machine Stiffness" k="machine_stiffness" ph="e.g. 2.6 GN/m (stiff frame)"
              helper="Required for post-peak / CSS tests" />
            <F label="Measuring Span / Range" k="measuring_span" ph="e.g. Axial: 0–2600 kN; Lateral: 0–100 kN" />
            <F label="Load Cell Accuracy" k="load_cell_accuracy" ph="e.g. ±0.5% of indicated load"
              helper="Typically ≤ 1% per ISRM" />
            <F label="Platen Diameter (mm)" k="platen_diameter" type="number" ph="e.g. 54"
              helper="Must be ≥ specimen diameter" />
            <F label="Platen Hardness" k="platen_hardness" ph="e.g. HRC 58–60 (hardened steel)"
              helper="ISRM: hardened steel platens required" />
            <F label="Spherical Seat" k="spherical_seat" type="select" opts={['Yes — one seat (top)', 'Yes — two seats', 'No']}
            />
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)', margin: '14px 0 8px', textTransform: 'uppercase' }}>Calibration Records</div>
          <div className="form-grid">
            <F label="Last Calibration Date" k="calibration_date" type="date"
              helper="Equipment must be within valid calibration period" />
            <F label="Next Calibration Due" k="calibration_due" type="date" />
            <F label="Calibration Certificate No." k="calibration_cert_no" ph="e.g. NABL/2024/0125"
              helper="Issued by accredited calibration authority" />
            <F label="Calibration Standard" k="calibration_standard" ph="e.g. ISO 7500-1 / ASTM E4"
              helper="Governing calibration standard" />
            <F label="Calibration Accuracy" k="calibration_info" ph="e.g. ±0.5% of full scale range"
              helper="As stated on calibration certificate" />
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== SPECIMEN INPUT FORM ===== */
function SpecimenForm({ config, onAdd, specimenCount }) {
  const [fields, setFields] = useState({});
  const [specNo, setSpecNo] = useState('');
  const [openSections, setOpenSections] = useState({ 'Specimen Geometry': true });
  const [showErrors, setShowErrors] = useState(false);
  const upd = (k, v) => setFields(prev => ({ ...prev, [k]: v }));

  const handleAutofill = () => {
    const mock = MOCK_SPECIMENS[config.key] && MOCK_SPECIMENS[config.key][0];
    if (mock) {
      setSpecNo(`${config.key}-${Date.now().toString().slice(-4)}`);
      setFields(mock.f);
      setShowErrors(false);
    }
  };

  const { errors, warnings } = validateSpecimen(config.key, fields, specNo, specimenCount);
  const hasErrors = errors.length > 0;
  const errorMap = {};
  errors.forEach(e => { errorMap[e.field] = { msg: e.msg, type: 'error' }; });
  warnings.forEach(w => { if (!errorMap[w.field]) errorMap[w.field] = { msg: w.msg, type: 'warning' }; });

  const infoMsgs = getInfoMessages(config.key, specimenCount);
  const groups = groupFields(config.fields);

  const handleAdd = () => {
    if (hasErrors) { setShowErrors(true); return; }
    const results = config.calc(fields);
    onAdd({ specimen_no: specNo || `S-${Date.now() % 10000}`, fields, results });
    setFields({});
    setSpecNo('');
    setShowErrors(false);
  };

  const toggleSection = (title) => setOpenSections(prev => ({ ...prev, [title]: !prev[title] }));

  return (
    <div className="section">
      <div className="section-header">
        <h3><span className="section-icon">{Icon.edit}</span> Add Specimen</h3>
      </div>
      <div className="section-body">
        <div className="formula-bar" style={{ marginBottom: 12 }}>{config.formula}</div>

        {showErrors && hasErrors && (
          <div className="validation-banner">
            {errors.length} required field{errors.length > 1 ? 's are' : ' is'} missing or invalid. Please fix before continuing.
          </div>
        )}
        {infoMsgs.map((m, i) => <div className="info-banner" key={i}>{m}</div>)}

        {/* Specimen No */}
        <div className={`form-group field-required ${showErrors && errorMap['_specNo'] ? 'field-error' : ''}`} style={{ marginBottom: 12 }}>
          <label>Specimen No.</label>
          <input value={specNo} onChange={e => setSpecNo(e.target.value)} placeholder="e.g. UCS-01" />
          {showErrors && errorMap['_specNo'] && <div className="field-msg error">{errorMap['_specNo'].msg}</div>}
        </div>

        {/* Grouped fields */}
        {groups.map(g => {
          const isOpen = openSections[g.title] !== undefined ? openSections[g.title] : g.defaultOpen;
          return (
            <div className="form-section" key={g.title}>
              <div className="form-section-header" onClick={() => toggleSection(g.title)}>
                <h4>{g.title}</h4>
                <span className={`form-section-chevron ${isOpen ? 'open' : ''}`}>▼</span>
              </div>
              {isOpen && (
                <div className="form-grid">
                  {g.fields.map(f => {
                    const err = errorMap[f.k];
                    const showErr = showErrors && err?.type === 'error';
                    const showWarn = err?.type === 'warning' && fields[f.k];
                    const isReq = isRequired(config.key, f.k);
                    const helper = getFieldHelper(f.k);
                    const hasVal = fields[f.k] !== undefined && fields[f.k] !== '';
                    const isValid = hasVal && !err;
                    return (
                      <div className={`form-group ${isReq ? 'field-required' : ''} ${showErr ? 'field-error' : ''} ${showWarn ? 'field-warning' : ''}`} key={f.k}>
                        <label>{f.l}{f.u ? ` (${f.u})` : ''}</label>
                        {f.t === 'select' ? (
                          <select value={fields[f.k] || ''} onChange={e => upd(f.k, e.target.value)}>
                            <option value="">— Select —</option>
                            {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        ) : (
                          <input type={f.t} value={fields[f.k] || ''} onChange={e => upd(f.k, e.target.value)}
                            step={f.t === 'number' ? 'any' : undefined} placeholder={f.ph || ''} />
                        )}
                        {helper && <div className="field-helper">{helper}</div>}
                        {showErr && <div className="field-msg error">{err.msg}</div>}
                        {showWarn && <div className="field-msg warning">{err.msg}</div>}
                        {isValid && <div className="field-msg valid">✓</div>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <div style={{ marginTop: 12, display: 'flex', gap: '8px' }}>
          <button className={`btn btn-accent ${showErrors && hasErrors ? 'btn-disabled' : ''}`} onClick={handleAdd}>+ Add Specimen</button>
          <button className="btn" onClick={handleAutofill}>Load Example</button>
        </div>
      </div>
    </div>
  );
}

/* ===== SPECIMEN CARD LIST ===== */
function SpecimenList({ specimens, config, selected, onSelect, onDelete, onUploadImage }) {
  if (!specimens.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">{Icon.cube}</div>
        <h3>No Specimens</h3>
        <p>Add your first specimen using the form above.</p>
      </div>
    );
  }
  return (
    <div className="specimen-list">
      {specimens.map((s, i) => {
        const pv = s.results[config.primary.k];
        const dimKey = config.fields[0];
        return (
          <div key={s.id || i} className={`specimen-card fade-in ${selected === i ? 'selected' : ''}`}
            onClick={() => onSelect(i)}>
            <div className="specimen-card-thumb">
              {s.image_data ? <img src={s.image_data} alt="" /> : <span className="placeholder">{Icon.camera}</span>}
            </div>
            <div className="specimen-card-info">
              <div className="specimen-card-id">{s.specimen_no}</div>
              <div className="specimen-card-dims">
                {dimKey && s.fields[dimKey.k] ? `${dimKey.l}: ${s.fields[dimKey.k]} ${dimKey.u}` : ''}
              </div>
            </div>
            <div className="specimen-card-result" style={{ color: config.color }}>
              {pv !== undefined ? `${pv} ${config.primary.u}` : '—'}
            </div>
            <div className="specimen-card-actions" onClick={e => e.stopPropagation()}>
              <button className="btn btn-sm btn-icon" onClick={() => onUploadImage(i)} title="Attach Image">{Icon.camera}</button>
              <button className="btn btn-sm btn-danger" onClick={() => onDelete(i)} title="Delete">✕</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ===== Helper to get label from resultLabels ===== */
function getResultLabel(config, k) {
  const lbl = config.resultLabels && config.resultLabels[k];
  if (!lbl) return { name: k, symbol: k };
  if (typeof lbl === 'string') return { name: lbl, symbol: k };
  return lbl;
}

function renderSymbol(sym) {
  if (typeof sym !== 'string') return sym;
  if (sym.includes('_')) {
    const parts = sym.split('_');
    return <>{parts[0]}<sub>{parts.slice(1).join('_')}</sub></>;
  }
  return sym;
}

/* ===== RESULTS TABLE ===== */
function ResultsTable({ specimens, config, selected, onSelect, onDelete }) {
  if (!specimens.length) return null;
  const customCols = getTableColumns(config.key);

  // Fallback to generic if no custom columns defined
  if (!customCols) {
    const resultKeys = Object.keys(specimens[0].results);
    const dimFields = config.fields.filter(f => f.t === 'number').slice(0, 3);
    return (
      <div className="section">
        <div className="section-header"><h3><span className="section-icon">{Icon.chart}</span> Results Summary</h3></div>
        <div className="section-body">
          <div className="results-table-wrap">
            <table className="results-table">
              <thead><tr><th>#</th><th>Specimen</th>
                {dimFields.map(f => <th key={f.k}>{f.l} ({f.u})</th>)}
                {resultKeys.map(k => {
                  const lbl = getResultLabel(config, k);
                  return <th key={k} style={k === config.primary.k ? { color: config.color } : {}}>{renderSymbol(lbl.symbol)}</th>;
                })}
                <th style={{ width: '40px' }}></th>
              </tr></thead>
              <tbody>{specimens.map((s, i) => (
                <tr key={s.id || i} className={selected === i ? 'selected' : ''} onClick={() => onSelect(i)} style={{ cursor: 'pointer' }}>
                  <td>{i + 1}</td><td>{s.specimen_no}</td>
                  {dimFields.map(f => <td key={f.k}>{s.fields[f.k] ?? '—'}</td>)}
                  {resultKeys.map(k => <td key={k} className={k === config.primary.k ? 'result-primary' : ''} style={k === config.primary.k ? { color: config.color } : {}}>{s.results[k] ?? '—'}</td>)}
                  <td style={{ textAlign: 'center' }}>
                    <button className="icon-btn" style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: '4px' }} onClick={(e) => { e.stopPropagation(); onDelete(i); }}>
                      {Icon.trash}
                    </button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Mohr-Coulomb summary for TXC/SHR
  let summaryRow = null;
  if (config.key === 'TXC' && specimens.length >= 2) {
    const pairs = specimens.map(s => ({ s3: +(s.fields.confining_pressure || 0), s1: +(s.results.sigma1 || 0) }));
    const n = pairs.length, sx = pairs.reduce((a, p) => a + p.s3, 0), sy = pairs.reduce((a, p) => a + p.s1, 0);
    const sxy = pairs.reduce((a, p) => a + p.s3 * p.s1, 0), sx2 = pairs.reduce((a, p) => a + p.s3 * p.s3, 0);
    const m = (n * sxy - sx * sy) / (n * sx2 - sx * sx), b = (sy - m * sx) / n;
    if (m > 1) {
      const phiR = Math.asin((m - 1) / (m + 1)), phi = phiR * 180 / Math.PI;
      const c = b * (1 - Math.sin(phiR)) / (2 * Math.cos(phiR));
      summaryRow = `Cohesion c = ${c.toFixed(2)} MPa | Friction Angle φ = ${phi.toFixed(1)}°`;
    }
  }
  if (config.key === 'SHR' && specimens.length >= 3) {
    const pts = specimens.map(s => ({ sn: +(s.results.sigma_n || 0), tp: +(s.results.tau_peak || 0) }));
    const n = pts.length, sx = pts.reduce((a, p) => a + p.sn, 0), sy = pts.reduce((a, p) => a + p.tp, 0);
    const sxy = pts.reduce((a, p) => a + p.sn * p.tp, 0), sx2 = pts.reduce((a, p) => a + p.sn * p.sn, 0);
    const slope = (n * sxy - sx * sy) / (n * sx2 - sx * sx), intercept = (sy - slope * sx) / n;
    const phi = Math.atan(slope) * 180 / Math.PI;
    summaryRow = `Cohesion c = ${intercept.toFixed(2)} MPa | Friction Angle φ = ${phi.toFixed(1)}°`;
  }

  return (
    <div className="section">
      <div className="section-header"><h3><span className="section-icon">{Icon.chart}</span> Results Summary</h3></div>
      <div className="section-body">
        <div className="results-table-wrap">
          <table className="results-table">
            <thead><tr>
              <th>#</th><th>Specimen</th>
              {customCols.map(c => (
                <th key={c.key} style={c.primary ? { color: config.color, textTransform: 'none' } : { textTransform: 'none' }}>{c.label}</th>
              ))}
              <th style={{ width: '40px' }}></th>
            </tr></thead>
            <tbody>
              {specimens.map((s, i) => (
                <tr key={s.id || i} className={selected === i ? 'selected' : ''} onClick={() => onSelect(i)} style={{ cursor: 'pointer' }}>
                  <td>{i + 1}</td>
                  <td>{s.specimen_no}</td>
                  {customCols.map(c => {
                    const val = c.getValue(s);
                    const cc = c.colorClass ? c.colorClass(s) : '';
                    return <td key={c.key} className={cc}>{val ?? '—'}</td>;
                  })}
                  <td style={{ textAlign: 'center' }}>
                    <button className="icon-btn" style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: '4px' }} onClick={(e) => { e.stopPropagation(); onDelete(i); }}>
                      {Icon.trash}
                    </button>
                  </td>
                </tr>
              ))}
              {summaryRow && (
                <tr className="result-summary-row">
                  <td colSpan={customCols.length + 2} style={{ textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 12 }}>
                    {summaryRow}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ===== STATISTICS ===== */
function Statistics({ specimens, config }) {
  if (specimens.length < 2) return null;
  const vals = specimens.map(s => s.results[config.primary.k]).filter(v => v !== undefined && v !== null);
  if (vals.length < 2) return null;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const std = Math.sqrt(vals.reduce((s, v) => s + (v - avg) ** 2, 0) / (vals.length - 1));
  const primaryLbl = getResultLabel(config, config.primary.k);
  const stats = [
    { l: 'Average', v: avg.toFixed(3) },
    { l: 'Std Dev', v: std.toFixed(3) },
    { l: 'Minimum', v: Math.min(...vals).toFixed(3) },
    { l: 'Maximum', v: Math.max(...vals).toFixed(3) },
    { l: 'Count', v: vals.length },
  ];

  let txcStats = null;
  if (config.key === 'TXC' && specimens.length >= 2) {
    const pairs = specimens.map(s => ({
      s3: +(s.fields.confining_pressure || 0),
      s1: +(s.results.sigma1 || 0)
    })).filter(p => p.s3 !== undefined && p.s1 !== undefined);

    if (pairs.length >= 2) {
      const n = pairs.length;
      const sumX = pairs.reduce((acc, p) => acc + p.s3, 0);
      const sumY = pairs.reduce((acc, p) => acc + p.s1, 0);
      const sumXY = pairs.reduce((acc, p) => acc + p.s3 * p.s1, 0);
      const sumX2 = pairs.reduce((acc, p) => acc + p.s3 * p.s3, 0);

      const m = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
      const b = (sumY - m * sumX) / n;

      if (m > 1) {
        const phiRad = Math.asin((m - 1) / (m + 1));
        const phiDeg = phiRad * (180 / Math.PI);
        const c = b * (1 - Math.sin(phiRad)) / (2 * Math.cos(phiRad));
        txcStats = { phi: phiDeg, c: c };
      }
    }
  }

  return (
    <div className="section">
      <div className="section-header"><h3><span className="section-icon">{Icon.trending}</span> Statistical Summary — {primaryLbl.name} ({renderSymbol(primaryLbl.symbol)}) ({config.primary.u})</h3></div>
      <div className="section-body">
        <div className="stats-grid">
          {stats.map(s => (
            <div className="stat-card" key={s.l}>
              <div className="stat-label">{s.l}</div>
              <div className="stat-value" style={{ color: config.color }}>{s.v}</div>
            </div>
          ))}
        </div>

        {txcStats && (
          <div style={{ marginTop: 16 }}>
            <h4 style={{ color: 'var(--muted)', fontSize: 11, fontFamily: 'var(--mono)', margin: '8px 0', textTransform: 'uppercase' }}>Mohr-Coulomb Parameters (Linear Regression)</h4>
            <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="stat-card">
                <div className="stat-label">Cohesion (c)</div>
                <div className="stat-value" style={{ color: 'var(--accent)' }}>{txcStats.c.toFixed(2)} MPa</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Friction Angle (φ)</div>
                <div className="stat-value" style={{ color: 'var(--accent)' }}>{txcStats.phi.toFixed(2)}°</div>
              </div>
            </div>
          </div>
        )}
        {config.key === 'TXC' && specimens.length >= 2 && (
          <MohrCircleChart specimens={specimens} />
        )}
      </div>
    </div>
  );
}

function MohrCircleChart({ specimens }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !specimens.length) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.parentElement.clientWidth;
    const H = canvas.height = 300;
    const pad = { t: 30, r: 20, b: 50, l: 60 };
    const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim();
    ctx.fillRect(0, 0, W, H);

    const maxS = Math.max(...specimens.map(s => +s.results.sigma1 || 0)) * 1.1 || 100;
    const toX = v => pad.l + (v / maxS) * pw;
    const toY = v => pad.t + ph - (v / (maxS / 2)) * ph;

    // Axes
    const cs = getComputedStyle(document.documentElement);
    const themeMuted = cs.getPropertyValue('--muted').trim() || '#888';
    ctx.strokeStyle = themeMuted;
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, pad.t + ph);
    ctx.lineTo(pad.l + pw, pad.t + ph); ctx.stroke();
    ctx.fillStyle = themeMuted;
    ctx.font = '10px Space Mono,monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Normal Stress σ (MPa)', pad.l + pw / 2, H - 6);

    // Draw Mohr circles
    specimens.forEach((s, i) => {
      const s3 = +(s.fields.confining_pressure || 0);
      const s1 = +(s.results.sigma1 || 0);
      const cx = (s1 + s3) / 2, r = (s1 - s3) / 2;
      const px = toX(cx), py = toY(0);
      const pr = (r / maxS) * pw;
      ctx.beginPath();
      ctx.arc(px, py, pr, Math.PI, 0);
      ctx.strokeStyle = `hsl(${i * 60 + 200},70%,60%)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = `hsl(${i * 60 + 200},70%,60%)`;
      ctx.font = '10px monospace';
      ctx.fillText(`σ₃=${s3}`, toX(s3), py + 14);
    });
  }, [specimens]);
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)', margin: '16px 0 6px', textTransform: 'uppercase' }}>Mohr Circle Diagram</div>
      <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 6, border: '1px solid var(--border)' }} />
    </div>
  );
}

/* ===== DETAIL PANEL ===== */
function DetailPanel({ specimen, config, rawData, onRawChange, onAddRow, onDeleteRow }) {
  const [showRaw, setShowRaw] = useState(false);
  if (!specimen) return null;
  return (
    <div className="detail-panel fade-in">
      <h3>Specimen: {specimen.specimen_no}</h3>
      <h4 style={{ color: 'var(--muted)', fontSize: 11, fontFamily: 'var(--mono)', margin: '8px 0', textTransform: 'uppercase' }}>Calculated Results</h4>
      <div className="detail-grid">
        {Object.entries(specimen.results).map(([k, v]) => {
          const lbl = getResultLabel(config, k);
          return (
            <div className="detail-item" key={k}>
              <span className="detail-item-label">{renderSymbol(lbl.symbol)} — {lbl.name}</span>
              <span className="detail-item-value" style={k === config.primary.k ? { color: config.color } : {}}>{v}</span>
            </div>
          );
        })}
      </div>
      <h4 style={{ color: 'var(--muted)', fontSize: 11, fontFamily: 'var(--mono)', margin: '12px 0 8px', textTransform: 'uppercase' }}>Input Values</h4>
      <div className="detail-grid">
        {config.fields.map(f => (
          <div className="detail-item" key={f.k}>
            <span className="detail-item-label">{f.l}</span>
            <span className="detail-item-value">{specimen.fields[f.k] || '—'}</span>
          </div>
        ))}
      </div>
      {specimen.image_data && (
        <div className="detail-image">
          <div style={{ padding: '6px 10px', fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>
            {specimen.image_type || 'Photo'}
          </div>
          <img src={specimen.image_data} alt="Specimen" />
        </div>
      )}
      {/* Raw Data */}
      <div style={{ marginTop: 16 }}>
        <div className="section-header" onClick={() => setShowRaw(!showRaw)} style={{ borderRadius: 6 }}>
          <h3><span className="section-icon">{Icon.data}</span> Original Testing Data</h3>
          <span className={`section-chevron ${showRaw ? 'open' : ''}`}>▼</span>
        </div>
        {showRaw && (
          <div style={{ marginTop: 8 }}>
            <div className="raw-table-wrap">
              <table className="raw-table">
                <thead>
                  <tr>{config.rawCols.map(c => <th key={c}>{c}</th>)}</tr>
                </thead>
                <tbody>
                  {rawData.map((row, ri) => (
                    <tr key={row.id || ri}>
                      {config.rawCols.map((c, ci) => (
                        <td key={ci}>
                          <input value={row.data[c] || ''} onChange={e => onRawChange(ri, c, e.target.value)} />
                        </td>
                      ))}
                      <td><button className="btn btn-sm btn-danger" onClick={() => onDeleteRow(ri)}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="btn-group" style={{ marginTop: 8 }}>
              <button className="btn btn-sm" onClick={onAddRow}>+ Add Row</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== IMAGE UPLOAD MODAL ===== */
const IMAGE_TYPES = ['Failure Specimen Photo', 'Stress-Strain Curve Picture', 'SEM Image', 'CT Image', 'Microseismic Events Distribution Map', 'Other'];

function ImageModal({ onClose, onUpload }) {
  const [imgType, setImgType] = useState(IMAGE_TYPES[0]);
  const [customLabel, setCustomLabel] = useState('');
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      onUpload(ev.target.result, imgType === 'Other' ? customLabel || 'Other' : imgType);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Attach Specimen Image</h3>
        <div className="modal-options">
          {IMAGE_TYPES.map(t => (
            <div key={t} className={`modal-option ${imgType === t ? 'selected' : ''}`} onClick={() => setImgType(t)}>
              {t}
            </div>
          ))}
        </div>
        {imgType === 'Other' && (
          <div className="form-group" style={{ marginTop: 8 }}>
            <label>Custom Label</label>
            <input value={customLabel} onChange={e => setCustomLabel(e.target.value)} placeholder="Enter label" />
          </div>
        )}
        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
          <button className="btn btn-accent" onClick={() => fileRef.current.click()}>Choose File</button>
          <button className="btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ===== EXPORT BAR ===== */
function ExportBar({ testType }) {
  const download = async (url) => {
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
  };
  return (
    <div className="export-bar no-print">
      <button className="btn btn-icon" onClick={() => download(api.exportCSV(testType))}>{Icon.download}<span>CSV</span></button>
      <button className="btn btn-icon" onClick={() => download(api.exportXML(testType))}>{Icon.fileCode}<span>XML (ISRM)</span></button>
      {testType === 'UCS' && <button className="btn btn-icon" onClick={() => download(api.exportAGS(testType))}>{Icon.fileText}<span>AGS4NZ</span></button>}
      <button className="btn btn-icon" onClick={() => download(api.exportExcel(testType))}>{Icon.table}<span>Excel</span></button>
      <button className="btn btn-icon" onClick={() => window.print()}>{Icon.printer}<span>Print</span></button>
    </div>
  );
}

/* ===== FOOTER ===== */
function Footer({ onPageChange }) {
  return (
    <footer className="app-footer no-print">
      <div className="footer-accent-line"></div>
      <div className="footer-content">
        <div className="footer-meta">
          <div className="footer-credit">
            <span className="footer-credit-label">Student</span>
            <span className="footer-credit-value">Manish Yadav <span className="footer-roll">21MI31041</span></span>
          </div>
          <div className="footer-credit">
            <span className="footer-credit-label">Under Guidance of</span>
            <span className="footer-credit-value">Prof. A.K. Verma</span>
          </div>
        </div>
        <nav className="footer-nav">
          <a href="#methods" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('methods'); }}>Test Methods</a>
          <a href="#params" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('params'); }}>Parameters</a>
          <a href="#entry" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('entry'); }}>Data Entry</a>
          <a href="#calc" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('calc'); }}>Calculations</a>
          <a href="#viewer" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('viewer'); }}>Data Viewer</a>
          <a href="#report" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('report'); }}>Report</a>
        </nav>
        <div className="footer-bottom">
          <span>Copyright &copy; {new Date().getFullYear()} Manish Yadav. All rights reserved.</span>
          <span className="footer-dot">·</span>
          <span>ISRM Suggested Methods — Zheng et al. (2014)</span>
        </div>
      </div>
    </footer>
  );
}

/* ===== MAIN APP ===== */
export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [activePage, setActivePage] = useState('home');
  const [activeTab, setActiveTab] = useState('UCS');
  const [showProject, setShowProject] = useState(false);
  const [project, setProject] = useState({});
  const [apparatus, setApparatus] = useState({});
  const [specimens, setSpecimens] = useState({});
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [imageModal, setImageModal] = useState(null);
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const config = getTestConfig(activeTab);
  const curSpecimens = specimens[activeTab] || [];
  const selectedSpecimen = selectedIdx !== null ? curSpecimens[selectedIdx] : null;

  useEffect(() => {
    (async () => {
      try {
        const p = await api.getProject();
        setProject(p);
        const a = await api.getApparatus('UCS');
        setApparatus(a);
        const s = await api.getSpecimens('UCS');
        setSpecimens(prev => ({ ...prev, UCS: s }));
      } catch (e) { console.error(e); }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    setSelectedIdx(null);
    setRawData([]);
    (async () => {
      try {
        const a = await api.getApparatus(activeTab);
        setApparatus(a);
        if (!specimens[activeTab]) {
          const s = await api.getSpecimens(activeTab);
          setSpecimens(prev => ({ ...prev, [activeTab]: s }));
        }
      } catch (e) { console.error(e); }
    })();
  }, [activeTab]);

  useEffect(() => {
    if (selectedSpecimen && selectedSpecimen.id) {
      api.getRawData(selectedSpecimen.id).then(setRawData).catch(() => setRawData([]));
    } else {
      setRawData([]);
    }
  }, [selectedIdx, activeTab]);

  const handleProjectChange = useCallback((p) => {
    setProject(p);
    api.updateProject(p).catch(console.error);
  }, []);

  const handleApparatusChange = useCallback((a) => {
    setApparatus(a);
    api.updateApparatus(activeTab, a).catch(console.error);
  }, [activeTab]);

  const handleAddSpecimen = useCallback(async (data) => {
    try {
      const s = await api.createSpecimen(activeTab, data);
      setSpecimens(prev => ({ ...prev, [activeTab]: [...(prev[activeTab] || []), s] }));
    } catch (e) { console.error(e); }
  }, [activeTab]);

  const handleDeleteSpecimen = useCallback(async (idx) => {
    const s = curSpecimens[idx];
    if (!s) return;
    try {
      await api.deleteSpecimen(s.id);
      setSpecimens(prev => ({
        ...prev,
        [activeTab]: prev[activeTab].filter((_, i) => i !== idx),
      }));
      if (selectedIdx === idx) setSelectedIdx(null);
      else if (selectedIdx > idx) setSelectedIdx(selectedIdx - 1);
    } catch (e) { console.error(e); }
  }, [activeTab, curSpecimens, selectedIdx]);

  const handleUploadImage = useCallback(async (base64, type) => {
    const idx = imageModal;
    const s = curSpecimens[idx];
    if (!s) return;
    try {
      await api.updateSpecimen(s.id, { ...s, image_data: base64, image_type: type });
      setSpecimens(prev => ({
        ...prev,
        [activeTab]: prev[activeTab].map((sp, i) =>
          i === idx ? { ...sp, image_data: base64, image_type: type } : sp
        ),
      }));
    } catch (e) { console.error(e); }
    setImageModal(null);
  }, [imageModal, activeTab, curSpecimens]);

  const handleAddRawRow = useCallback(async () => {
    if (!selectedSpecimen) return;
    try {
      const res = await api.addRawRow(selectedSpecimen.id, { row_index: rawData.length, data: {} });
      setRawData(prev => [...prev, { id: res.id, data: {} }]);
    } catch (e) { console.error(e); }
  }, [selectedSpecimen, rawData]);

  const handleRawChange = useCallback((ri, col, val) => {
    setRawData(prev => {
      const next = [...prev];
      next[ri] = { ...next[ri], data: { ...next[ri].data, [col]: val } };
      api.updateRawRow(next[ri].id, { data: next[ri].data }).catch(console.error);
      return next;
    });
  }, []);

  const handleDeleteRawRow = useCallback(async (ri) => {
    const row = rawData[ri];
    if (!row) return;
    try {
      await api.deleteRawRow(row.id);
      setRawData(prev => prev.filter((_, i) => i !== ri));
    } catch (e) { console.error(e); }
  }, [rawData]);

  const counts = {};
  TEST_CONFIGS.forEach(t => { counts[t.key] = (specimens[t.key] || []).length; });

  const handlePageChange = useCallback((page, testKey) => {
    setActivePage(page);
    setShowProject(false);
    if (testKey) setActiveTab(testKey);
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'var(--mono)', color: 'var(--accent)' }}>
        Loading ISRM System...
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage onNavigate={handlePageChange} />;
      case 'report':
        return <ReportView project={project} allSpecimens={specimens} />;
      case 'methods':
        return <TestMethodsTable onUseTest={(abbr) => { setActiveTab(abbr); setActivePage('entry'); }} />;
      case 'params':
        return <ParameterReference />;
      case 'calc':
        return <CalculationsEngine />;
      case 'viewer':
        return <DataViewer allSpecimens={specimens} />;
      case 'entry':
      default:
        return (
          <>
            <TabBar active={activeTab} onSelect={setActiveTab} counts={counts} />
            <div className="main-layout">
              <div className="left-panel no-print">
                <ApparatusSection apparatus={apparatus} onChange={handleApparatusChange} />
                <SpecimenForm config={config} onAdd={handleAddSpecimen} specimenCount={curSpecimens.length} />
                <SpecimenList specimens={curSpecimens} config={config} selected={selectedIdx}
                  onSelect={setSelectedIdx} onDelete={handleDeleteSpecimen}
                  onUploadImage={(i) => setImageModal(i)} />
              </div>
              <div className="right-panel">
                {curSpecimens.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">{Icon.chart}</div>
                    <h3>No Data Yet</h3>
                    <p>Add specimens on the left panel to see results here.</p>
                  </div>
                ) : (<>
                  <ResultsTable specimens={curSpecimens} config={config} selected={selectedIdx} onSelect={setSelectedIdx} onDelete={handleDeleteSpecimen} />
                  <Statistics specimens={curSpecimens} config={config} />
                  <DetailPanel specimen={selectedSpecimen} config={config} rawData={rawData}
                    onRawChange={handleRawChange} onAddRow={handleAddRawRow} onDeleteRow={handleDeleteRawRow} />
                  <ExportBar testType={activeTab} />
                </>)}
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div id="app-root" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header
        showProject={showProject} onToggleProject={() => setShowProject(!showProject)}
        theme={theme} onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        activePage={activePage} onPageChange={handlePageChange}
      />
      <TopNav activePage={activePage} onPageChange={handlePageChange} />
      <ProjectInfoBar show={showProject} project={project} onChange={handleProjectChange} />
      <div style={{ flex: 1 }} onClick={() => showProject && setShowProject(false)}>
        {renderPage()}
      </div>
      {imageModal !== null && (
        <ImageModal onClose={() => setImageModal(null)} onUpload={handleUploadImage} />
      )}
      <Footer onPageChange={handlePageChange} />
    </div>
  );
}

