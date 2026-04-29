import { useState, useMemo } from 'react';
import { CHILDREN_NODES, CATEGORY_COLORS, CATEGORY_LIST } from '../data/childrenNodesData';
import { Icon } from '../icons';

export default function ParameterReference() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const filtered = useMemo(() => {
    let list = CHILDREN_NODES;
    if (activeCategory) list = list.filter(n => n.category === activeCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(n =>
        n.name.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.example.toLowerCase().includes(q)
      );
    }
    return list;
  }, [search, activeCategory]);

  return (
    <div className="ref-page">
      <div className="ref-header">
        <div>
          <h2 className="ref-title">Data Structure — Children Nodes Reference</h2>
          <p className="ref-subtitle">Table 2 — All parameter definitions from the ISRM electronic format</p>
        </div>
      </div>

      <div className="ref-toolbar">
        <div className="ref-filters">
          <button className={`ref-filter-pill ${!activeCategory ? 'active' : ''}`}
            onClick={() => setActiveCategory(null)}>All ({CHILDREN_NODES.length})</button>
          {CATEGORY_LIST.map(cat => {
            const c = CATEGORY_COLORS[cat];
            const count = CHILDREN_NODES.filter(n => n.category === cat).length;
            return (
              <button key={cat}
                className={`ref-filter-pill ${activeCategory === cat ? 'active' : ''}`}
                style={activeCategory === cat
                  ? { background: c.bg, borderColor: c.border, color: c.text }
                  : { borderColor: c.border, color: c.text }}
                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}>
                {c.label} ({count})
              </button>
            );
          })}
        </div>
        <div className="ref-search">
          <input type="text" placeholder="Search parameters..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="ref-count">{filtered.length} parameter{filtered.length !== 1 ? 's' : ''}</div>

      <div className="params-table-wrap">
        <table className="params-table">
          <thead>
            <tr>
              <th style={{ width: 40 }}>#</th>
              <th>Children Node Name</th>
              <th>Suggested Unit / Type</th>
              <th>Description</th>
              <th>Example</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(n => {
              const c = CATEGORY_COLORS[n.category];
              const isExp = expandedId === n.id;
              return (
                <ParamRow key={n.id} node={n} colors={c} expanded={isExp}
                  onToggle={() => setExpandedId(isExp ? null : n.id)} />
              );
            })}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">{Icon.search}</div>
          <h3>No matching parameters</h3>
          <p>Try adjusting your search or filter.</p>
        </div>
      )}
    </div>
  );
}

function ParamRow({ node, colors, expanded, onToggle }) {
  const n = node, c = colors;
  return (
    <>
      <tr className={`params-row ${expanded ? 'expanded' : ''}`}
        style={{ background: c.bg, borderLeftColor: c.text }}
        onClick={onToggle}>
        <td className="params-num">{n.id}</td>
        <td className="params-name">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span className="params-cat-dot" style={{ background: c.text }} />
            <span>{n.name}</span>
          </div>
        </td>
        <td className="params-unit">{n.unit}</td>
        <td className="params-desc">{n.description}</td>
        <td className="params-example">{n.example}</td>
      </tr>
      {expanded && (
        <tr className="params-detail-row">
          <td colSpan={5}>
            <div className="params-detail-card fade-in" style={{ borderColor: c.border }}>
              <div className="params-detail-header">
                <span className="params-detail-badge" style={{ background: c.bg, color: c.text, borderColor: c.border }}>
                  {c.label}
                </span>
                <span className="params-detail-name">{n.name}</span>
              </div>
              <div className="params-detail-grid">
                <div className="params-detail-item">
                  <span className="params-detail-label">Unit / Type</span>
                  <span className="params-detail-value">{n.unit}</span>
                </div>
                <div className="params-detail-item">
                  <span className="params-detail-label">Description</span>
                  <span className="params-detail-value">{n.description}</span>
                </div>
                <div className="params-detail-item">
                  <span className="params-detail-label">Example Value</span>
                  <span className="params-detail-value">{n.example}</span>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
