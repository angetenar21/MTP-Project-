import { useState, useMemo } from 'react';
import { TEST_METHODS, CATEGORIES } from '../data/testMethodsData';
import { Icon } from '../icons';

const COLUMNS = [
  { key: 'scope',        label: 'Scope & Introduction' },
  { key: 'apparatus',    label: 'Apparatus' },
  { key: 'procedures',   label: 'Procedures' },
  { key: 'calculations', label: 'Calculations' },
  { key: 'reporting',    label: 'Reporting of Results' },
];

export default function TestMethodsTable({ onUseTest }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [expanded, setExpanded] = useState(null);

  const filtered = useMemo(() => {
    let list = TEST_METHODS;
    if (category !== 'All') list = list.filter(t => t.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.scope.toLowerCase().includes(q) ||
        t.calculations.toLowerCase().includes(q) ||
        t.abbr.toLowerCase().includes(q)
      );
    }
    return list;
  }, [search, category]);

  const toggle = (id) => setExpanded(expanded === id ? null : id);

  return (
    <div className="ref-page">
      <div className="ref-header">
        <div>
          <h2 className="ref-title">ISRM Test Methods Overview</h2>
          <p className="ref-subtitle">Table 1 — All 10 test methods from the ISRM Suggested Method (Zheng et al. 2014)</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="ref-toolbar">
        <div className="ref-filters">
          {CATEGORIES.map(c => (
            <button key={c}
              className={`ref-filter-pill ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="ref-search">
          <input
            type="text"
            placeholder="Search test methods..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Results count */}
      <div className="ref-count">{filtered.length} test method{filtered.length !== 1 ? 's' : ''}</div>

      {/* Table */}
      <div className="methods-table-wrap">
        <table className="methods-table">
          <thead>
            <tr>
              <th style={{ width: 40 }}>#</th>
              <th>Test Method Name</th>
              {COLUMNS.map(c => (
                <th key={c.key}>{c.label}</th>
              ))}
              <th style={{ width: 100 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.id} className="methods-row">
                <td className="methods-num">{t.id}</td>
                <td className="methods-name" style={{ minWidth: '180px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="methods-abbr">{t.abbr}</span>
                    <span style={{ fontWeight: 600 }}>{t.name}</span>
                    <span className={`methods-cat cat-${t.category.toLowerCase()}`}>{t.category}</span>
                  </div>
                </td>
                {COLUMNS.map(c => (
                  <td key={c.key} className="methods-cell-wrap">
                    {t[c.key]}
                  </td>
                ))}
                <td>
                  <button className="btn btn-sm btn-accent" onClick={(e) => { e.stopPropagation(); onUseTest(t.abbr); }}>
                    Use Test →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">{Icon.search}</div>
          <h3>No matching tests</h3>
          <p>Try adjusting your search or filter.</p>
        </div>
      )}
    </div>
  );
}
