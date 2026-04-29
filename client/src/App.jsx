import { useState, useCallback, useRef, useEffect } from 'react';
import { TEST_CONFIGS, getTestConfig } from './testConfigs';
import { api } from './api';
import { Icon } from './icons';
import TestMethodsTable from './components/TestMethodsTable';
import ParameterReference from './components/ParameterReference';
import CalculationsEngine from './components/CalculationsEngine';
import ReportView from './components/ReportView';
import DataViewer from './components/DataViewer';
import './index.css';

const NAV_TABS = [
  { key: 'methods', label: 'Test Methods', icon: 'list' },
  { key: 'params', label: 'Parameters', icon: 'book' },
  { key: 'entry', label: 'Data Entry', icon: 'edit' },
  { key: 'calc', label: 'Calculations', icon: 'calc' },
  { key: 'report', label: 'Report', icon: 'chart' },
  { key: 'viewer', label: 'Data Viewer', icon: 'eye' },
];

/* ===== HEADER ===== */
function Header({ showProject, onToggleProject, theme, onToggleTheme, activePage, onPageChange }) {
  return (
    <header className="header">
      <div className="header-left">
        <div className="header-logo">IR</div>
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
    <div className="top-nav">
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
        <Field label="Project Site" k="project_site" ph="e.g. Manali-Leh Highway, km 42" />
        <Field label="Orientation" k="orientation" ph="e.g. Bedding dip 30° NE" />
        <Field label="Sampling Method" k="sampling_method" type="select"
          opts={['Drill hole sampling','Outcrop','Core','Other']} />
        <Field label="Sample Date" k="sample_date" type="date" />
        <Field label="Tested By" k="tested_by" ph="e.g. Dr. Sharma" />
        <Field label="Checked By" k="checked_by" ph="e.g. Prof. Verma" />
        <Field label="Lab Name" k="lab_name" ph="e.g. Rock Mechanics Lab, IIT Roorkee" />
        <Field label="Email" k="email" ph="e.g. lab@iitr.ac.in" />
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
    <div className="tab-bar">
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
  return (
    <div className="section">
      <div className="section-header" onClick={() => setOpen(!open)}>
        <h3><span className="section-icon">{Icon.settings}</span> Apparatus Information</h3>
        <span className={`section-chevron ${open ? 'open' : ''}`}>▼</span>
      </div>
      {open && (
        <div className="section-body">
          <div className="form-grid">
            <div className="form-group">
              <label>Apparatus Name</label>
              <input value={apparatus.apparatus_name || ''} onChange={e => upd('apparatus_name', e.target.value)} placeholder="e.g. Materials testing system" />
            </div>
            <div className="form-group">
              <label>Apparatus Type</label>
              <input value={apparatus.apparatus_type || ''} onChange={e => upd('apparatus_type', e.target.value)} placeholder="e.g. MTS 815.04" />
            </div>
            <div className="form-group full-width">
              <label>Measuring Span</label>
              <input value={apparatus.measuring_span || ''} onChange={e => upd('measuring_span', e.target.value)} placeholder="e.g. Axial force: 2600 kN" />
            </div>
            <div className="form-group full-width">
              <label>Calibration Information</label>
              <input value={apparatus.calibration_info || ''} onChange={e => upd('calibration_info', e.target.value)} placeholder="e.g. 0.5% of full scale range" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== SPECIMEN INPUT FORM ===== */
function SpecimenForm({ config, onAdd }) {
  const [fields, setFields] = useState({});
  const [specNo, setSpecNo] = useState('');
  const upd = (k, v) => setFields(prev => ({ ...prev, [k]: v }));

  const handleAdd = () => {
    const results = config.calc(fields);
    onAdd({ specimen_no: specNo || `S-${Date.now() % 10000}`, fields, results });
    setFields({});
    setSpecNo('');
  };

  return (
    <div className="section">
      <div className="section-header">
        <h3><span className="section-icon">{Icon.edit}</span> Add Specimen</h3>
      </div>
      <div className="section-body">
        <div className="formula-bar" style={{ marginBottom: 12 }}>{config.formula}</div>
        <div className="form-grid">
          <div className="form-group">
            <label>Specimen No.</label>
            <input value={specNo} onChange={e => setSpecNo(e.target.value)} placeholder="e.g. UCS-01" />
          </div>
          {config.fields.map(f => (
            <div className="form-group" key={f.k}>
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
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <button className="btn btn-accent" onClick={handleAdd}>+ Add Specimen</button>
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

/* ===== RESULTS TABLE ===== */
function ResultsTable({ specimens, config, selected, onSelect }) {
  if (!specimens.length) return null;
  const resultKeys = Object.keys(specimens[0].results);
  const dimFields = config.fields.filter(f => f.t === 'number').slice(0, 3);
  return (
    <div className="section">
      <div className="section-header"><h3><span className="section-icon">{Icon.chart}</span> Results Summary</h3></div>
      <div className="section-body">
        <div className="results-table-wrap">
          <table className="results-table">
            <thead>
              <tr>
                <th>#</th><th>Specimen</th>
                {dimFields.map(f => <th key={f.k} style={{ textTransform: 'none' }}>{f.l} ({f.u})</th>)}
                {resultKeys.map(k => {
                  const lbl = getResultLabel(config, k);
                  return (
                    <th key={k} style={{ textTransform: 'none', ...(k === config.primary.k ? { color: config.color } : {}) }}>
                      <div style={{ lineHeight: 1.3 }}>
                        <div style={{ fontSize: '0.78em', opacity: 0.75, fontWeight: 500 }}>{lbl.name}</div>
                        <div style={{ fontSize: '1.05em', fontWeight: 700, marginTop: 2 }}>{lbl.symbol}</div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {specimens.map((s, i) => (
                <tr key={s.id || i} className={selected === i ? 'selected' : ''} onClick={() => onSelect(i)} style={{ cursor: 'pointer' }}>
                  <td>{i + 1}</td>
                  <td>{s.specimen_no}</td>
                  {dimFields.map(f => <td key={f.k}>{s.fields[f.k] ?? '—'}</td>)}
                  {resultKeys.map(k => (
                    <td key={k} className={k === config.primary.k ? 'result-primary' : ''}
                      style={k === config.primary.k ? { color: config.color } : {}}>
                      {s.results[k] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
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
  return (
    <div className="section">
      <div className="section-header"><h3><span className="section-icon">{Icon.trending}</span> Statistical Summary — {primaryLbl.name} ({primaryLbl.symbol}) ({config.primary.u})</h3></div>
      <div className="section-body">
        <div className="stats-grid">
          {stats.map(s => (
            <div className="stat-card" key={s.l}>
              <div className="stat-label">{s.l}</div>
              <div className="stat-value" style={{ color: config.color }}>{s.v}</div>
            </div>
          ))}
        </div>
      </div>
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
              <span className="detail-item-label">{lbl.symbol} — {lbl.name}</span>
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
      <div className="footer-copyright">
        Copyright &copy; {new Date().getFullYear()} 21MI31041 Manish Yadav. MTP Project, Department of Mining Engineering, IIT Kharagpur.
      </div>
      <nav className="footer-nav">
        <a href="#methods" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('methods'); }}>Test Methods</a>
        <a href="#params" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('params'); }}>Parameters</a>
        <a href="#entry" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('entry'); }}>Data Entry</a>
        <a href="#calc" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('calc'); }}>Calculations</a>
        <a href="#report" className="footer-nav-link" onClick={(e) => { e.preventDefault(); onPageChange('report'); }}>Report</a>
      </nav>
    </footer>
  );
}

/* ===== MAIN APP ===== */
export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [activePage, setActivePage] = useState('entry');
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
      case 'methods':
        return <TestMethodsTable onUseTest={(abbr) => { setActiveTab(abbr); setActivePage('entry'); }} />;
      case 'params':
        return <ParameterReference />;
      case 'calc':
        return <CalculationsEngine />;
      case 'report':
        return <ReportView project={project} allSpecimens={specimens} />;
      case 'viewer':
        return <DataViewer allSpecimens={specimens} />;
      case 'entry':
      default:
        return (
          <>
            <TabBar active={activeTab} onSelect={setActiveTab} counts={counts} />
            <div className="main-layout">
              <div className="left-panel">
                <ApparatusSection apparatus={apparatus} onChange={handleApparatusChange} />
                <SpecimenForm config={config} onAdd={handleAddSpecimen} />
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
                  <ResultsTable specimens={curSpecimens} config={config} selected={selectedIdx} onSelect={setSelectedIdx} />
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
        activePage={activePage} onPageChange={setActivePage}
      />
      <TopNav activePage={activePage} onPageChange={setActivePage} />
      <ProjectInfoBar show={showProject} project={project} onChange={handleProjectChange} />
      <div style={{ flex: 1 }}>
        {renderPage()}
      </div>
      {imageModal !== null && (
        <ImageModal onClose={() => setImageModal(null)} onUpload={handleUploadImage} />
      )}
      <Footer onPageChange={setActivePage} />
    </div>
  );
}

