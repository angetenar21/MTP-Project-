/**
 * Per-test validation rules and results table column definitions.
 * Used by SpecimenForm (validation) and ResultsTable (column layout).
 */

// ── Validation ──────────────────────────────────────────────────────

function num(v) { return v !== '' && v !== undefined && v !== null && !isNaN(+v); }
function pos(v) { return num(v) && +v > 0; }

/** Returns { errors: [{field,msg}], warnings: [{field,msg}] } */
export function validateSpecimen(testKey, fields, specNo) {
  const e = [], w = [];
  const f = fields;

  // ── Universal ──
  if (!specNo || !specNo.trim()) e.push({ field: '_specNo', msg: 'Specimen ID is required' });
  if (f.diameter !== undefined && f.diameter !== '') {
    if (!pos(f.diameter)) e.push({ field: 'diameter', msg: 'Diameter must be > 0' });
    else if (+f.diameter < 54) w.push({ field: 'diameter', msg: 'Below ISRM recommended minimum core diameter of 54 mm' });
  }

  if (f.water_content !== undefined && f.water_content !== '') {
    if (+f.water_content < 0 || +f.water_content > 100) e.push({ field: 'water_content', msg: 'Water Content must be 0–100%' });
  }
  if (f.saturation_degree !== undefined && f.saturation_degree !== '') {
    if (+f.saturation_degree < 0 || +f.saturation_degree > 100) e.push({ field: 'saturation_degree', msg: 'Saturation must be 0–100%' });
  }
  if (f.test_date) {
    if (new Date(f.test_date) > new Date()) w.push({ field: 'test_date', msg: 'Test date is in the future' });
  }

  // ── UCS ──
  if (testKey === 'UCS') {
    if (!pos(f.height)) e.push({ field: 'height', msg: 'Height must be > 0' });
    if (pos(f.diameter) && pos(f.height)) {
      const ld = +f.height / +f.diameter;
      if (ld < 2.5 || ld > 3.0) w.push({ field: 'height', msg: `L/D = ${ld.toFixed(2)} — ISRM requires 2.5 to 3.0` });
    }
    if (f.ends_flatness !== undefined && f.ends_flatness !== '' && +f.ends_flatness > 0.02)
      e.push({ field: 'ends_flatness', msg: 'Ends flatness exceeds ISRM maximum of 0.02 mm' });
    if (f.sides_smoothness !== undefined && f.sides_smoothness !== '' && +f.sides_smoothness > 0.30)
      e.push({ field: 'sides_smoothness', msg: 'Sides smoothness exceeds ISRM maximum of 0.30 mm' });
    if (f.loading_rate !== undefined && f.loading_rate !== '' && (+f.loading_rate < 0.5 || +f.loading_rate > 1.0))
      w.push({ field: 'loading_rate', msg: 'ISRM recommends loading rate of 0.5–1.0 MPa/s' });
    if (!pos(f.max_load)) e.push({ field: 'max_load', msg: 'Failure Load must be > 0' });
  }

  // ── CSS ──
  if (testKey === 'CSS') {
    if (!pos(f.height)) e.push({ field: 'height', msg: 'Height must be > 0' });
    if (!pos(f.max_load)) e.push({ field: 'max_load', msg: 'Max Load must be > 0' });
  }

  // ── TST ──
  if (testKey === 'TST') {
    if (!pos(f.thickness)) e.push({ field: 'thickness', msg: 'Thickness must be > 0' });
    if (pos(f.thickness) && pos(f.diameter)) {
      const td = +f.thickness / +f.diameter;
      if (td < 0.3 || td > 0.8) w.push({ field: 'thickness', msg: `t/D = ${td.toFixed(2)} — ISRM recommends 0.3 to 0.8` });
    }
    if (!pos(f.failure_load)) e.push({ field: 'failure_load', msg: 'Failure Load must be > 0' });
    if (f.loading_rate !== undefined && f.loading_rate !== '' && (+f.loading_rate < 0.1 || +f.loading_rate > 1.0))
      w.push({ field: 'loading_rate', msg: 'ISRM recommends loading rate of 0.1–1.0 kN/s for tensile tests' });
  }

  // ── PLT ──
  if (testKey === 'PLT') {
    if (!pos(f.failure_load)) e.push({ field: 'failure_load', msg: 'Failure Load must be > 0' });
    if (!pos(f.de) && !pos(f.width)) e.push({ field: 'de', msg: 'De or Width must be > 0' });
  }

  // ── TXC ──
  if (testKey === 'TXC') {
    if (!pos(f.height)) e.push({ field: 'height', msg: 'Height must be > 0' });
    if (pos(f.diameter) && pos(f.height)) {
      const ld = +f.height / +f.diameter;
      if (ld < 2.0 || ld > 2.5) w.push({ field: 'height', msg: `L/D = ${ld.toFixed(2)} — ISRM triaxial requires 2.0 to 2.5` });
    }
    if (f.confining_pressure === undefined || f.confining_pressure === '' || +f.confining_pressure < 0)
      e.push({ field: 'confining_pressure', msg: 'Confining Pressure must be ≥ 0' });
    if (!pos(f.max_load)) e.push({ field: 'max_load', msg: 'Peak Axial Load must be > 0' });
    if (f.loading_rate !== undefined && f.loading_rate !== '' && (+f.loading_rate < 0.5 || +f.loading_rate > 1.0))
      w.push({ field: 'loading_rate', msg: 'ISRM recommends loading rate of 0.5–1.0 MPa/s for triaxial tests' });
  }

  // ── SHR ──
  if (testKey === 'SHR') {
    if (!pos(f.shear_area)) e.push({ field: 'shear_area', msg: 'Shear Area must be > 0' });
    if (!pos(f.normal_load)) e.push({ field: 'normal_load', msg: 'Normal Load must be > 0' });
    if (!pos(f.peak_shear_load)) e.push({ field: 'peak_shear_load', msg: 'Peak Shear Load must be > 0' });
    if (f.residual_shear_load !== undefined && f.residual_shear_load !== '' && +f.residual_shear_load > +f.peak_shear_load)
      w.push({ field: 'residual_shear_load', msg: 'Residual shear load should not exceed peak shear load' });
  }

  // ── IHI ──
  if (testKey === 'IHI') {
    if (!pos(f.peak_load)) e.push({ field: 'peak_load', msg: 'Peak Load must be > 0' });
    if (!pos(f.penetration_depth)) e.push({ field: 'penetration_depth', msg: 'Penetration Depth must be > 0' });
    if (f.height !== undefined && f.height !== '' && +f.height < 30)
      w.push({ field: 'height', msg: 'Specimen height recommended ≥ 30 mm for IHI test' });
  }

  // ── YMP ──
  if (testKey === 'YMP') {
    if (!pos(f.height)) e.push({ field: 'height', msg: 'Height must be > 0' });
    if (!num(f.stress_1) || !num(f.stress_2)) e.push({ field: 'stress_1', msg: 'Both stress levels are required for modulus calculation' });
    else if (+f.stress_2 <= +f.stress_1) e.push({ field: 'stress_2', msg: 'Upper stress σ₂ must be greater than lower stress σ₁' });
    if (!num(f.axial_strain_1) || !num(f.axial_strain_2)) e.push({ field: 'axial_strain_1', msg: 'Both axial strain readings are required' });
    if (!num(f.lateral_strain_1) || !num(f.lateral_strain_2)) e.push({ field: 'lateral_strain_1', msg: 'Both lateral strain readings are required' });
  }

  // ── BPS ──
  if (testKey === 'BPS') {
    if (!pos(f.failure_load)) e.push({ field: 'failure_load', msg: 'Failure Load must be > 0' });
    if (!pos(f.punch_diameter)) e.push({ field: 'punch_diameter', msg: 'Punch Diameter must be > 0' });
    if (!pos(f.thickness)) e.push({ field: 'thickness', msg: 'Thickness must be > 0' });
    if (pos(f.punch_diameter) && pos(f.diameter) && +f.punch_diameter >= +f.diameter)
      e.push({ field: 'punch_diameter', msg: 'Punch diameter must be smaller than specimen diameter' });
  }

  // ── SWL ──
  if (testKey === 'SWL') {
    if (!pos(f.height)) e.push({ field: 'height', msg: 'Initial height L₀ must be > 0' });
    if (f.delta_l_comp === undefined || f.delta_l_comp === '') e.push({ field: 'delta_l_comp', msg: 'Compensated deformation ΔL is required' });
    if (f.delta_l_noncomp === undefined || f.delta_l_noncomp === '') e.push({ field: 'delta_l_noncomp', msg: 'Non-compensated deformation ΔL is required' });
    if (f.water_content_before !== undefined && f.water_content_after !== undefined &&
        f.water_content_before !== '' && f.water_content_after !== '' &&
        +f.water_content_after < +f.water_content_before)
      w.push({ field: 'water_content_after', msg: 'Water content after swelling should typically be ≥ initial water content' });
  }

  // ── FRT ──
  if (testKey === 'FRT') {
    if (!pos(f.height)) e.push({ field: 'height', msg: 'Specimen width W must be > 0' });
    if (!pos(f.thickness)) e.push({ field: 'thickness', msg: 'Specimen thickness B must be > 0' });
    if (!pos(f.notch_length)) e.push({ field: 'notch_length', msg: 'Notch length a must be > 0' });
    if (!pos(f.max_load)) e.push({ field: 'max_load', msg: 'Peak load Pmax must be > 0' });
    if (pos(f.notch_length) && pos(f.height)) {
      const aW = +f.notch_length / +f.height;
      if (aW < 0.45 || aW > 0.55) w.push({ field: 'notch_length', msg: `a/W = ${aW.toFixed(2)} — ISRM FRT method requires 0.45 to 0.55` });
    }
    if (pos(f.thickness) && pos(f.height) && +f.thickness > +f.height)
      w.push({ field: 'thickness', msg: 'Specimen thickness B should be less than width W' });
  }

  return { errors: e, warnings: w };
}

/** Info messages that depend on specimen count (for the panel, not blocking) */
export function getInfoMessages(testKey, specimenCount) {
  const msgs = [];
  if (testKey === 'TXC') {
    if (specimenCount < 2) msgs.push('Add at least 2 specimens to compute cohesion and friction angle');
    else if (specimenCount < 3) msgs.push('3 or more specimens recommended for reliable Mohr-Coulomb regression');
  }
  if (testKey === 'SHR') {
    if (specimenCount < 3) msgs.push('Minimum 3 specimens required to determine shear strength parameters');
  }
  return msgs;
}

// ── Per-test Results Table Columns ──────────────────────────────────

/** Returns array of { key, label, getValue(s), colorClass(s) } */
export function getTableColumns(testKey) {
  const cc = (v, lo, hi) => v <= 0 ? 'result-red' : (v >= lo && v <= hi ? 'result-green' : 'result-yellow');

  switch (testKey) {
    case 'TST': return [
      { key: 'diameter', label: 'Diameter D (mm)', getValue: s => s.fields.diameter },
      { key: 'thickness', label: 'Thickness t (mm)', getValue: s => s.fields.thickness },
      { key: 'failure_load', label: 'Failure Load P (kN)', getValue: s => s.fields.failure_load },
      { key: 'sigma_t', label: 'σₜ (MPa)', getValue: s => s.results.sigma_t, primary: true,
        colorClass: s => cc(+s.results.sigma_t || 0, 1, 30) },
    ];
    case 'UCS': return [
      { key: 'diameter', label: 'Diameter D (mm)', getValue: s => s.fields.diameter },
      { key: 'height', label: 'Height L (mm)', getValue: s => s.fields.height },
      { key: 'ld_ratio', label: 'L/D', getValue: s => s.fields.diameter && s.fields.height ? (+s.fields.height / +s.fields.diameter).toFixed(2) : '—' },
      { key: 'max_load', label: 'Load P (kN)', getValue: s => s.fields.max_load },
      { key: 'ucs', label: 'UCS σc (MPa)', getValue: s => s.results.ucs, primary: true,
        colorClass: s => cc(+s.results.ucs || 0, 1, 500) },
      { key: 'E', label: "E (GPa)", getValue: s => s.fields.youngs_modulus || '—',
        colorClass: s => { const v = +s.fields.youngs_modulus || 0; return v <= 0 ? 'result-red' : (v >= 1 && v <= 150 ? 'result-green' : 'result-yellow'); } },
      { key: 'nu', label: 'ν', getValue: s => s.fields.poissons_ratio || '—',
        colorClass: s => { const v = +s.fields.poissons_ratio || 0; return v <= 0 || v >= 0.5 ? 'result-red' : 'result-green'; } },
      { key: 'failure_type', label: 'Failure', getValue: s => s.fields.failure_type || '—' },
    ];
    case 'PLT': return [
      { key: 'de', label: 'De (mm)', getValue: s => s.fields.de || '—' },
      { key: 'failure_load', label: 'Load P (kN)', getValue: s => s.fields.failure_load },
      { key: 'Is', label: 'Is (MPa)', getValue: s => s.results.Is,
        colorClass: s => cc(+s.results.Is || 0, 0.01, 20) },
      { key: 'Is50', label: 'Is(50) (MPa)', getValue: s => s.results.Is50, primary: true,
        colorClass: s => cc(+s.results.Is50 || 0, 0.01, 20) },
      { key: 'failure_type', label: 'Failure', getValue: s => s.fields.test_type_plt || '—' },
    ];
    case 'TXC': return [
      { key: 'diameter', label: 'Diameter (mm)', getValue: s => s.fields.diameter },
      { key: 'height', label: 'Height (mm)', getValue: s => s.fields.height },
      { key: 'confining_pressure', label: 'σ₃ (MPa)', getValue: s => s.fields.confining_pressure },
      { key: 'sigma1', label: 'σ₁ (MPa)', getValue: s => s.results.sigma1, primary: true,
        colorClass: s => cc(+s.results.sigma1 || 0, 1, 1000) },
      { key: 'failure_type', label: 'Failure', getValue: s => s.fields.failure_type || '—' },
    ];
    case 'SHR': return [
      { key: 'sigma_n', label: 'σₙ (MPa)', getValue: s => s.results.sigma_n },
      { key: 'tau_peak', label: 'τₚ (MPa)', getValue: s => s.results.tau_peak, primary: true,
        colorClass: s => cc(+s.results.tau_peak || 0, 0.01, 100) },
      { key: 'tau_residual', label: 'τᵣ (MPa)', getValue: s => s.results.tau_residual },
      { key: 'normal_displacement', label: 'δₙ (mm)', getValue: s => s.fields.normal_displacement || '—' },
      { key: 'shear_displacement', label: 'δₛ (mm)', getValue: s => s.fields.shear_displacement || '—' },
    ];
    case 'IHI': return [
      { key: 'diameter', label: 'Diameter (mm)', getValue: s => s.fields.diameter },
      { key: 'height', label: 'Height (mm)', getValue: s => s.fields.height },
      { key: 'peak_load', label: 'Peak Load (kN)', getValue: s => s.fields.peak_load },
      { key: 'penetration', label: 'Penetration (mm)', getValue: s => s.fields.penetration_depth },
      { key: 'IHI', label: 'IH (kN/mm)', getValue: s => s.results.IHI, primary: true,
        colorClass: s => cc(+s.results.IHI || 0, 0.01, 50) },
    ];
    default: return null; // Use generic fallback
  }
}

// ── Field grouping for form sections ──────────────────────────────

const GEOMETRY_KEYS = ['diameter', 'height', 'thickness', 'de', 'width', 'shear_area', 'notch_length', 'punch_diameter', 'ends_flatness', 'sides_smoothness'];
const RESULTS_KEYS = ['youngs_modulus', 'poissons_ratio', 'modulus_method', 'axial_level', 'failure_type', 'failure_mode', 'specimen_behaviour', 'test_type_plt', 'test_type_txc'];

export function groupFields(fields) {
  const geometry = [], conditions = [], results = [];
  fields.forEach(f => {
    if (GEOMETRY_KEYS.includes(f.k)) geometry.push(f);
    else if (RESULTS_KEYS.includes(f.k)) results.push(f);
    else conditions.push(f);
  });
  return [
    { title: 'Specimen Geometry', fields: geometry, defaultOpen: true },
    { title: 'Test Conditions', fields: conditions, defaultOpen: false },
    { title: 'Results & Classification', fields: results, defaultOpen: false },
  ].filter(g => g.fields.length > 0);
}

// ── Helper text per field ──────────────────────────────────────────

const HELPERS = {
  diameter:           'ISRM recommended minimum: ≥ 54 mm (NX core); must be ≥ 10× largest grain size',
  height:             'UCS / TXC: L/D ratio must be 2.5–3.0; Brazilian disc: use Thickness field instead',
  ends_flatness:      'ISRM maximum: 0.02 mm — ends must be flat and perpendicular to axis',
  sides_smoothness:   'ISRM maximum: 0.30 mm departure from straightness over full length',
  loading_rate:       'UCS/CSS/TXC: 0.5–1.0 MPa/s | TST (Brazilian): 0.1–1.0 kN/s (failure in 1–10 min)',
  thickness:          'Brazilian disc t/D: ISRM recommends 0.5–0.6; allowed range 0.3–0.8',
  water_content:      'Gravimetric water content (ISRM): 0–100%. Report to ±0.1%',
  saturation_degree:  'Degree of saturation Sr: 0% = dry, 100% = fully saturated',
  axial_level:        'Stress level for modulus calc; typically 50% of peak strength',
  confining_pressure: 'Effective confining pressure σ3 in triaxial cell; must be ≥ 0',
  de:                 'PLT: Diam. test → Dₑ = D; Axial/Block → Dₑ = √(4WD/π). Ref: ISRM 1985',
  shear_area:         'Measured shear area A of the discontinuity surface (mm²)',
  notch_length:       'Chevron/SENB notch length a; a/W ratio must be 0.45–0.55 per ISRM FRT method',
  penetration_depth:  'Indentor penetration into specimen surface at peak load (mm)',
};

export function getFieldHelper(key) { return HELPERS[key] || ''; }

// ── Required fields (red asterisk) ─────────────────────────────────

const REQUIRED = {
  UCS: ['diameter', 'height', 'max_load', 'failure_type'],
  CSS: ['diameter', 'height', 'max_load'],
  YMP: ['diameter', 'height', 'stress_1', 'stress_2', 'axial_strain_1', 'axial_strain_2', 'lateral_strain_1', 'lateral_strain_2'],
  TST: ['diameter', 'thickness', 'failure_load'],
  PLT: ['diameter', 'failure_load', 'de', 'test_type_plt'],
  TXC: ['diameter', 'height', 'confining_pressure', 'max_load'],
  SHR: ['shear_area', 'normal_load', 'peak_shear_load'],
  IHI: ['diameter', 'peak_load', 'penetration_depth'],
  BPS: ['diameter', 'thickness', 'failure_load', 'punch_diameter'],
  SWL: ['diameter', 'height', 'delta_l_comp', 'delta_l_noncomp'],
  FRT: ['diameter', 'height', 'thickness', 'notch_length', 'max_load'],
};

export function isRequired(testKey, fieldKey) {
  return (REQUIRED[testKey] || []).includes(fieldKey);
}
