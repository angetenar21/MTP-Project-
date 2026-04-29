import { useState, useEffect, useMemo } from 'react';
import { TEST_CONFIGS, getTestConfig } from '../testConfigs';
import { Icon } from '../icons';
import { api } from '../api';

export default function DataViewer({ allSpecimens }) {
  const [testType, setTestType] = useState('UCS');
  const [selectedSpecId, setSelectedSpecId] = useState(null);
  const [rawData, setRawData] = useState([]);
  const [page, setPage] = useState(0);
  const [view, setView] = useState('results'); // 'results' | 'raw' | 'chart'

  const config = getTestConfig(testType);
  const specimens = allSpecimens[testType] || [];

  const selectedSpec = useMemo(() => {
    if (!selectedSpecId) return specimens[0] || null;
    return specimens.find(s => s.id === selectedSpecId) || specimens[0] || null;
  }, [specimens, selectedSpecId]);

  // Load raw data when specimen changes
  useEffect(() => {
    if (selectedSpec && selectedSpec.id) {
      api.getRawData(selectedSpec.id).then(setRawData).catch(() => setRawData([]));
      setPage(0);
    } else {
      setRawData([]);
    }
  }, [selectedSpec]);

  const PAGE_SIZE = 50;
  const totalPages = Math.ceil(rawData.length / PAGE_SIZE);
  const pagedData = rawData.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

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
    a.download = `${testType}_${selectedSpec?.specimen_no || 'data'}_raw.csv`;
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
            <label>Specimen</label>
            <select value={selectedSpecId || ''} onChange={e => setSelectedSpecId(+e.target.value || null)}>
              {specimens.map(s => (
                <option key={s.id} value={s.id}>{s.specimen_no}</option>
              ))}
              {specimens.length === 0 && <option value="">No specimens</option>}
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

      {!selectedSpec ? (
        <div className="empty-state">
          <div className="empty-icon">{Icon.eye}</div>
          <h3>No Data Available</h3>
          <p>Enter specimen data in the Data Entry tab first.</p>
        </div>
      ) : (
        <>
          {/* Results View */}
          {view === 'results' && (
            <div className="section fade-in">
              <div className="section-header"><h3><span className="section-icon">{Icon.chart}</span> Specimen: {selectedSpec.specimen_no}</h3></div>
              <div className="section-body">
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
              </div>
            </div>
          )}

          {/* Raw Data View */}
          {view === 'raw' && (
            <div className="section fade-in">
              <div className="section-header">
                <h3><span className="section-icon">{Icon.data}</span> Original Testing Data ({rawData.length} rows)</h3>
                <button className="btn btn-sm btn-icon" onClick={downloadCSV}>{Icon.download}<span>CSV</span></button>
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

          {/* Chart View */}
          {view === 'chart' && (
            <div className="section fade-in">
              <div className="section-header"><h3><span className="section-icon">{Icon.trending}</span> Stress-Strain Chart</h3></div>
              <div className="section-body">
                {rawData.length < 2 ? (
                  <div className="empty-state" style={{ padding: 30 }}>
                    <p>Not enough raw data to plot a chart. Add more data points in the Data Entry tab.</p>
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: 30 }}>
                    <p>Use the Calculations Engine tab to upload CSV data and generate interactive stress-strain charts.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
