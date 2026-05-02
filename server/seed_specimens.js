/**
 * seed_specimens.js
 * Run once: node server/seed_specimens.js
 * Inserts 2-3 realistic specimens per ISRM test method.
 * Skips a test type if it already has specimens in the DB.
 */
const Database = require('better-sqlite3');
const path = require('path');
const PI = Math.PI;

const db = new Database(path.join(__dirname, 'isrm.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const project = db.prepare('SELECT id FROM projects LIMIT 1').get();
if (!project) { console.error('No project found. Start the server first.'); process.exit(1); }
const PID = project.id;

function hasSpecimens(testType) {
  return db.prepare('SELECT COUNT(*) as c FROM specimens WHERE project_id=? AND test_type=?').get(PID, testType).c > 0;
}

function insertSpecimen(testType, specimen_no, fields, results) {
  db.prepare('INSERT INTO specimens (project_id, test_type, specimen_no, fields_json, results_json) VALUES (?,?,?,?,?)')
    .run(PID, testType, specimen_no, JSON.stringify(fields), JSON.stringify(results));
}

// ── Calculation helpers (mirrors testConfigs.js) ──────────────────────────────

function calcUCS(f) {
  const D = +f.diameter, P = +f.max_load;
  const A0 = PI * (D / 2) ** 2;
  const ucs = A0 ? (P * 1000) / A0 : 0;
  return { A0: +A0.toFixed(2), ucs: +ucs.toFixed(3) };
}

function calcCSS(f) {
  const D = +f.diameter, P = +f.max_load, ea = +f.axial_strain, ed = +f.diametric_strain;
  const A0 = PI * (D / 2) ** 2;
  const ucs = A0 ? (P * 1000) / A0 : 0;
  const ev = ea + 2 * ed;
  const nu = ea ? Math.abs(ed / ea) : 0;
  return { A0: +A0.toFixed(2), ucs: +ucs.toFixed(3), volumetric_strain: +ev.toFixed(4), poissons_ratio: +nu.toFixed(3) };
}

function calcYMP(f) {
  const ds = +f.stress_2 - +f.stress_1;
  const dea = +f.axial_strain_2 - +f.axial_strain_1;
  const del = +f.lateral_strain_2 - +f.lateral_strain_1;
  const E = dea ? (ds / dea) / 1000 : 0;
  const nu = dea ? Math.abs(del / dea) : 0;
  return { E: +E.toFixed(3), nu: +nu.toFixed(4) };
}

function calcTXC(f) {
  const D = +f.diameter, P = +f.max_load, s3 = +f.confining_pressure;
  const phi = +f.friction_angle, c = +f.cohesion;
  const A0 = PI * (D / 2) ** 2;
  const s1 = A0 ? (P * 1000) / A0 + s3 : 0;
  const dev = s1 - s3;
  const tau = c + s3 * Math.tan(phi * PI / 180);
  return { A0: +A0.toFixed(2), sigma1: +s1.toFixed(3), deviatoric: +dev.toFixed(3), tau: +tau.toFixed(3) };
}

function calcPLT(f) {
  const D = +f.diameter, De_in = +f.de, P = +f.failure_load, W = +f.width;
  let De = De_in;
  if (!De && W && D) De = Math.sqrt(4 * (W * D) / PI);
  const Is = De ? (P * 1000) / (De * De) : 0;
  const F = De ? Math.pow(De / 50, 0.45) : 0;
  const Is50 = Is * F;
  const estUCS = 24 * Is50;
  return { Is: +Is.toFixed(4), F: +F.toFixed(4), Is50: +Is50.toFixed(4), estimated_UCS: +estUCS.toFixed(3) };
}

function calcTST(f) {
  const D = +f.diameter, t = +f.thickness, P = +f.failure_load;
  const st = (D && t) ? (2 * P * 1000) / (PI * D * t) : 0;
  return { sigma_t: +st.toFixed(3) };
}

function calcSHR(f) {
  const A = +f.shear_area, N = +f.normal_load, V = +f.peak_shear_load, Vr = +f.residual_shear_load;
  const sn = A ? (N * 1000) / A : 0;
  const tp = A ? (V * 1000) / A : 0;
  const tr = A ? (Vr * 1000) / A : 0;
  const phi = sn ? Math.atan(tp / sn) * (180 / PI) : 0;
  return { sigma_n: +sn.toFixed(3), tau_peak: +tp.toFixed(3), tau_residual: +tr.toFixed(3), phi: +phi.toFixed(2) };
}

function calcIHI(f) {
  const P = +f.peak_load, h = +f.penetration_depth;
  const ihi = h ? P / h : 0;
  return { IHI: +ihi.toFixed(4) };
}

function calcBPS(f) {
  const D = +f.diameter, t = +f.thickness, P = +f.failure_load, Pd = +f.punch_diameter;
  const Ap = PI * Pd * t;
  const ibps = Ap ? (P * 1000) / Ap : 0;
  const sf = D ? Math.pow(50 / D, 0.45) : 0;
  const corrected = ibps * sf;
  return { A_punch: +Ap.toFixed(2), IBPS_uncorrected: +ibps.toFixed(3), size_factor: +sf.toFixed(4), IBPS_corrected: +corrected.toFixed(3) };
}

function calcSWL(f) {
  const D = +f.diameter, L0 = +f.height, dlc = +f.delta_l_comp, dln = +f.delta_l_noncomp;
  const A = PI * (D / 2) ** 2;
  const ecs = L0 ? (dlc / L0) * 100 : 0;
  const ens = L0 ? (dln / L0) * 100 : 0;
  return { A: +A.toFixed(2), epsilon_cs: +ecs.toFixed(4), epsilon_ns: +ens.toFixed(4) };
}

function calcFRT(f) {
  const B = +f.thickness, W = +f.height, a = +f.notch_length, Pmax = +f.max_load;
  const aW = W ? a / W : 0;
  const faw = W ? 2.9 * (aW ** 0.5) - 4.6 * (aW ** 1.5) + 21.8 * (aW ** 2.5) - 37.6 * (aW ** 3.5) + 38.7 * (aW ** 4.5) : 0;
  const sqrtW_m = Math.sqrt(W / 1000);
  const B_m = B / 1000;
  const KIc = (B_m && sqrtW_m) ? (((Pmax * 1000) / (B_m * sqrtW_m)) * faw) / 1e6 : 0;
  const Wf = +f.work_of_fracture || 0;
  return { a_over_W: +aW.toFixed(4), f_aW: +faw.toFixed(4), KIc: +KIc.toFixed(4), Wf: +Wf.toFixed(4) };
}

// ── Specimen data ──────────────────────────────────────────────────────────────

const SEEDS = {

  UCS: [
    {
      no: 'UCS-01',
      f: { diameter: '54.0', height: '135.0', ends_flatness: '0.010', sides_smoothness: '0.05',
           water_content: '0.8', saturation_degree: '30', loading_orientation: '90',
           loading_rate: '0.5', max_load: '248.5', axial_strain_fail: '3.2',
           lateral_strain_fail: '1.1', youngs_modulus: '42.3', poissons_ratio: '0.24',
           modulus_method: 'Tangent Modulus', axial_level: '50', failure_type: 'Shear',
           test_duration: '0.42', test_date: '2025-10-14' }
    },
    {
      no: 'UCS-02',
      f: { diameter: '54.0', height: '136.5', ends_flatness: '0.012', sides_smoothness: '0.06',
           water_content: '0.9', saturation_degree: '32', loading_orientation: '90',
           loading_rate: '0.5', max_load: '261.2', axial_strain_fail: '3.5',
           lateral_strain_fail: '1.2', youngs_modulus: '44.1', poissons_ratio: '0.25',
           modulus_method: 'Tangent Modulus', axial_level: '50', failure_type: 'Shear',
           test_duration: '0.45', test_date: '2025-10-14' }
    },
    {
      no: 'UCS-03',
      f: { diameter: '54.0', height: '134.0', ends_flatness: '0.009', sides_smoothness: '0.04',
           water_content: '0.7', saturation_degree: '28', loading_orientation: '90',
           loading_rate: '0.6', max_load: '255.8', axial_strain_fail: '3.3',
           lateral_strain_fail: '1.15', youngs_modulus: '43.5', poissons_ratio: '0.24',
           modulus_method: 'Tangent Modulus', axial_level: '50', failure_type: 'Shear',
           test_duration: '0.40', test_date: '2025-10-15' }
    },
  ],

  CSS: [
    {
      no: 'CSS-01',
      f: { diameter: '54.0', height: '135.0', water_content: '0.9', saturation_degree: '35',
           loading_orientation: '90', loading_rate: '0.05', max_load: '262.0',
           axial_strain: '4.2', diametric_strain: '1.55', circumferential_strain: '1.55',
           youngs_modulus: '41.8', poissons_ratio: '0.27', modulus_method: 'Tangent',
           axial_level: '50', failure_type: 'Shear', specimen_behaviour: 'Brittle',
           test_duration: '0.85', test_date: '2025-10-20' }
    },
    {
      no: 'CSS-02',
      f: { diameter: '54.0', height: '135.5', water_content: '1.0', saturation_degree: '38',
           loading_orientation: '90', loading_rate: '0.05', max_load: '275.5',
           axial_strain: '4.6', diametric_strain: '1.65', circumferential_strain: '1.65',
           youngs_modulus: '43.2', poissons_ratio: '0.26', modulus_method: 'Tangent',
           axial_level: '50', failure_type: 'Shear', specimen_behaviour: 'Brittle',
           test_duration: '0.90', test_date: '2025-10-20' }
    },
  ],

  YMP: [
    {
      no: 'YMP-01',
      f: { diameter: '54.0', height: '135.0', stress_1: '10.0', stress_2: '100.0',
           loading_orientation: '90',
           axial_strain_1: '0.000240', axial_strain_2: '0.002150',
           lateral_strain_1: '0.000058', lateral_strain_2: '0.000530' }
    },
    {
      no: 'YMP-02',
      f: { diameter: '54.0', height: '134.5', stress_1: '10.0', stress_2: '100.0',
           loading_orientation: '90',
           axial_strain_1: '0.000225', axial_strain_2: '0.002085',
           lateral_strain_1: '0.000055', lateral_strain_2: '0.000520' }
    },
  ],

  TXC: [
    {
      no: 'TXC-01',
      f: { diameter: '54.0', height: '108.0', confining_pressure: '5.0',
           max_load: '348.2', water_content: '0.8', saturation_degree: '40',
           loading_orientation: '90', loading_rate: '0.5',
           friction_angle: '34', cohesion: '11.5',
           test_type_txc: 'Individual', failure_type: 'Shear',
           test_duration: '0.9', test_date: '2025-11-03' }
    },
    {
      no: 'TXC-02',
      f: { diameter: '54.0', height: '108.0', confining_pressure: '10.0',
           max_load: '412.6', water_content: '0.8', saturation_degree: '40',
           loading_orientation: '90', loading_rate: '0.5',
           friction_angle: '34', cohesion: '11.5',
           test_type_txc: 'Individual', failure_type: 'Shear',
           test_duration: '1.0', test_date: '2025-11-03' }
    },
    {
      no: 'TXC-03',
      f: { diameter: '54.0', height: '108.5', confining_pressure: '20.0',
           max_load: '536.4', water_content: '0.9', saturation_degree: '42',
           loading_orientation: '90', loading_rate: '0.5',
           friction_angle: '34', cohesion: '11.5',
           test_type_txc: 'Individual', failure_type: 'Shear',
           test_duration: '1.1', test_date: '2025-11-04' }
    },
  ],

  PLT: [
    {
      no: 'PLT-D01',
      f: { diameter: '54.0', de: '54.0', width: '54.0', failure_load: '13.2',
           test_type_plt: 'Diametral', anisotropic: 'No',
           water_content: '0.6', loading_orientation: '90', test_date: '2025-10-18' }
    },
    {
      no: 'PLT-D02',
      f: { diameter: '54.0', de: '54.0', width: '54.0', failure_load: '14.5',
           test_type_plt: 'Diametral', anisotropic: 'No',
           water_content: '0.5', loading_orientation: '90', test_date: '2025-10-18' }
    },
    {
      no: 'PLT-A01',
      f: { diameter: '54.0', de: '54.0', width: '54.0', failure_load: '11.8',
           test_type_plt: 'Axial', anisotropic: 'No',
           water_content: '0.6', loading_orientation: '0', test_date: '2025-10-19' }
    },
  ],

  TST: [
    {
      no: 'TST-01',
      f: { diameter: '54.0', thickness: '28.0', failure_load: '19.5',
           water_content: '0.6', saturation_degree: '30', loading_orientation: '90',
           loading_rate: '0.2', failure_mode: 'Central split',
           test_duration: '0.22', test_date: '2025-10-22' }
    },
    {
      no: 'TST-02',
      f: { diameter: '54.0', thickness: '27.5', failure_load: '18.8',
           water_content: '0.7', saturation_degree: '32', loading_orientation: '90',
           loading_rate: '0.2', failure_mode: 'Central split',
           test_duration: '0.20', test_date: '2025-10-22' }
    },
    {
      no: 'TST-03',
      f: { diameter: '54.0', thickness: '28.5', failure_load: '20.2',
           water_content: '0.6', saturation_degree: '28', loading_orientation: '90',
           loading_rate: '0.2', failure_mode: 'Central split',
           test_duration: '0.24', test_date: '2025-10-23' }
    },
  ],

  SHR: [
    {
      no: 'SHR-01',
      f: { shear_area: '2290.2', normal_load: '3.0', peak_shear_load: '5.8',
           residual_shear_load: '2.5', normal_displacement: '0.12', shear_displacement: '2.2',
           consolidation: 'Yes', loading_orientation: '90',
           test_duration: '1.0', test_date: '2025-11-08' }
    },
    {
      no: 'SHR-02',
      f: { shear_area: '2290.2', normal_load: '5.0', peak_shear_load: '8.4',
           residual_shear_load: '3.8', normal_displacement: '0.14', shear_displacement: '2.5',
           consolidation: 'Yes', loading_orientation: '90',
           test_duration: '1.0', test_date: '2025-11-08' }
    },
    {
      no: 'SHR-03',
      f: { shear_area: '2290.2', normal_load: '8.0', peak_shear_load: '12.1',
           residual_shear_load: '5.6', normal_displacement: '0.18', shear_displacement: '3.1',
           consolidation: 'Yes', loading_orientation: '90',
           test_duration: '1.2', test_date: '2025-11-09' }
    },
  ],

  IHI: [
    {
      no: 'IHI-01',
      f: { diameter: '54.0', height: '40.0', peak_load: '5.2', penetration_depth: '0.82',
           water_content: '0.5', saturation_degree: '25', loading_orientation: '90',
           loading_rate: '0.1', failure_mode: 'Crushing',
           test_duration: '0.30', test_date: '2025-11-12' }
    },
    {
      no: 'IHI-02',
      f: { diameter: '54.0', height: '40.5', peak_load: '4.8', penetration_depth: '0.79',
           water_content: '0.5', saturation_degree: '25', loading_orientation: '90',
           loading_rate: '0.1', failure_mode: 'Crushing',
           test_duration: '0.28', test_date: '2025-11-12' }
    },
  ],

  BPS: [
    {
      no: 'BPS-01',
      f: { diameter: '54.0', thickness: '10.0', failure_load: '14.8',
           punch_diameter: '20.0', water_content: '0.5',
           loading_direction: 'Strongest', loading_orientation: '90', test_date: '2025-11-15' }
    },
    {
      no: 'BPS-02',
      f: { diameter: '54.0', thickness: '10.0', failure_load: '13.5',
           punch_diameter: '20.0', water_content: '0.5',
           loading_direction: 'Weakest', loading_orientation: '0', test_date: '2025-11-15' }
    },
  ],

  SWL: [
    {
      no: 'SWL-01',
      f: { diameter: '54.0', height: '25.0', delta_l_comp: '0.38', delta_l_noncomp: '0.52',
           applied_axial_stress: '0.0', water_content_before: '2.4', water_content_after: '5.6',
           saturation_before: '28', saturation_after: '92', grain_density: '2.65',
           test_temperature: '22', immersion_water: 'Distilled water',
           seating_load: '0.01', loading_orientation: '90', test_date: '2025-11-18' }
    },
    {
      no: 'SWL-02',
      f: { diameter: '54.0', height: '25.0', delta_l_comp: '0.42', delta_l_noncomp: '0.58',
           applied_axial_stress: '0.0', water_content_before: '2.6', water_content_after: '6.0',
           saturation_before: '30', saturation_after: '95', grain_density: '2.65',
           test_temperature: '22', immersion_water: 'Distilled water',
           seating_load: '0.01', loading_orientation: '90', test_date: '2025-11-18' }
    },
  ],

  FRT: [
    {
      no: 'FRT-01',
      f: { diameter: '54.0', height: '25.0', thickness: '22.0', notch_length: '12.5',
           max_load: '4.52', load_at_eval: '4.30', loading_orientation: '90',
           loading_rate: '0.1', youngs_modulus: '45.0', poissons_ratio: '0.25',
           water_content: '0.5', saturation_degree: '30',
           test_date: '2025-11-20', work_of_fracture: '0.048' }
    },
    {
      no: 'FRT-02',
      f: { diameter: '54.0', height: '25.0', thickness: '22.0', notch_length: '12.5',
           max_load: '4.38', load_at_eval: '4.15', loading_orientation: '90',
           loading_rate: '0.1', youngs_modulus: '44.5', poissons_ratio: '0.25',
           water_content: '0.5', saturation_degree: '28',
           test_date: '2025-11-20', work_of_fracture: '0.046' }
    },
  ],
};

// ── Calc dispatch ──────────────────────────────────────────────────────────────
const CALCS = { UCS: calcUCS, CSS: calcCSS, YMP: calcYMP, TXC: calcTXC,
                PLT: calcPLT, TST: calcTST, SHR: calcSHR, IHI: calcIHI,
                BPS: calcBPS, SWL: calcSWL, FRT: calcFRT };

// ── Insert ─────────────────────────────────────────────────────────────────────
let total = 0;
for (const [testType, specimens] of Object.entries(SEEDS)) {
  if (hasSpecimens(testType)) {
    console.log(`  SKIP  ${testType} — already has specimens`);
    continue;
  }
  for (const { no, f } of specimens) {
    const results = CALCS[testType](f);
    insertSpecimen(testType, no, f, results);
    console.log(`  INSERT ${testType} / ${no} → primary = ${JSON.stringify(results)}`);
    total++;
  }
}

console.log(`\nDone — ${total} specimen(s) inserted.`);
db.close();
