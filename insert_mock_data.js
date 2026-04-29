const db = require('./server/db');

// Ensure project exists
const project = db.prepare('SELECT id FROM projects LIMIT 1').get();
if (!project) { console.log('No project found!'); process.exit(1); }

// Update project with Longyou Sandstone data from the paper
db.prepare(`UPDATE projects SET
  rock_type='Sandstone', lithology='Fine-grained quartz sandstone with feldspar and mica, reddish-brown',
  formation_code='J3', weathering_alteration='Slightly weathered; no alteration',
  project_name='Longyou Cavern Investigation', project_site='Longyou',
  orientation='Bedding horizontal', sampling_method='Core',
  sample_date='2010-01-15', tested_by='Dr. J. Zheng', checked_by='Prof. Z.Y. Yang',
  lab_name='Rock Mechanics Lab, Zhejiang University', email='zheng@zju.edu.cn',
  accrediting_body='ISRM', remarks='Test data per Zheng et al. 2014, Rock Mech Rock Eng 47:221-254',
  geo_mode='coordinate', x_coord='119.172', y_coord='29.035', z_coord='45.0'
WHERE id=?`).run(project.id);

// Insert apparatus for UCS
let app = db.prepare('SELECT id FROM apparatus WHERE project_id=? AND test_type=?').get(project.id, 'UCS');
if (!app) {
  db.prepare(`INSERT INTO apparatus (project_id, test_type, apparatus_name, apparatus_type, measuring_span, calibration_info)
    VALUES (?,?,?,?,?,?)`).run(project.id, 'UCS', 'Materials Testing System', 'MTS 815.04',
    'Axial force: 2600 kN; Confining pressure: 140 MPa', '0.5% of full scale range, calibrated 2009-12-01');
} else {
  db.prepare(`UPDATE apparatus SET apparatus_name='Materials Testing System', apparatus_type='MTS 815.04',
    measuring_span='Axial force: 2600 kN; Confining pressure: 140 MPa',
    calibration_info='0.5% of full scale range, calibrated 2009-12-01' WHERE id=?`).run(app.id);
}

// Clear old UCS specimens
db.prepare('DELETE FROM raw_data WHERE specimen_id IN (SELECT id FROM specimens WHERE project_id=? AND test_type=?)').run(project.id, 'UCS');
db.prepare('DELETE FROM specimens WHERE project_id=? AND test_type=?').run(project.id, 'UCS');

// 5 specimens from Table 2 of the paper
const PI = Math.PI;
const specimens = [
  { no:'LY-UCS-01', d:50.0, h:100.0, ef:0.02, ss:0.30, wc:2.1, sat:2.1, dur:0.15, date:'2010-02-01', lr:0.5, lo:'90.0', ucs:17.5, E:36.14, nu:0.32, ft:'Shear', mm:'Tangent Modulus', al:50 },
  { no:'LY-UCS-02', d:50.1, h:100.3, ef:0.01, ss:0.25, wc:2.3, sat:2.3, dur:0.14, date:'2010-02-01', lr:0.5, lo:'90.0', ucs:18.2, E:37.50, nu:0.30, ft:'Axial Cleavage', mm:'Tangent Modulus', al:50 },
  { no:'LY-UCS-03', d:49.9, h:99.8, ef:0.02, ss:0.28, wc:2.0, sat:2.0, dur:0.16, date:'2010-02-02', lr:0.5, lo:'90.0', ucs:16.8, E:34.80, nu:0.33, ft:'Shear', mm:'Tangent Modulus', al:50 },
  { no:'LY-UCS-04', d:50.0, h:100.1, ef:0.01, ss:0.20, wc:2.2, sat:2.2, dur:0.15, date:'2010-02-02', lr:0.5, lo:'90.0', ucs:19.1, E:38.20, nu:0.29, ft:'Shear', mm:'Tangent Modulus', al:50 },
  { no:'LY-UCS-05', d:50.2, h:100.5, ef:0.02, ss:0.22, wc:1.9, sat:1.9, dur:0.14, date:'2010-02-03', lr:0.5, lo:'90.0', ucs:17.9, E:35.60, nu:0.31, ft:'Axial Cleavage', mm:'Tangent Modulus', al:50 },
];

specimens.forEach(s => {
  const A0 = PI * (s.d / 2) ** 2;
  const maxLoad = s.ucs * A0 / 1000; // back-calculate kN from MPa
  const fields = {
    diameter: s.d, height: s.h, ends_flatness: s.ef, sides_smoothness: s.ss,
    water_content: s.wc, saturation_degree: s.sat, loading_rate: s.lr,
    max_load: +maxLoad.toFixed(2),
    axial_strain_fail: +(s.ucs / (s.E * 1000) * 1000).toFixed(4),
    lateral_strain_fail: +(s.ucs / (s.E * 1000) * 1000 * s.nu).toFixed(4),
    youngs_modulus: s.E, poissons_ratio: s.nu,
    modulus_method: s.mm, axial_level: s.al, failure_type: s.ft,
    test_duration: s.dur, test_date: s.date,
  };
  const results = { A0: +A0.toFixed(2), ucs: s.ucs };

  const info = db.prepare('INSERT INTO specimens (project_id,test_type,specimen_no,fields_json,results_json) VALUES (?,?,?,?,?)')
    .run(project.id, 'UCS', s.no, JSON.stringify(fields), JSON.stringify(results));

  // Generate realistic raw data (20 rows per specimen)
  const peakStress = s.ucs;
  for (let j = 0; j < 20; j++) {
    const frac = j / 19;
    const stress = frac < 0.9 ? peakStress * frac / 0.9 : peakStress * (1 - (frac - 0.9) * 3);
    const axStrain = frac * 500;
    const latStrain = -frac * 500 * s.nu;
    const pressure = stress * A0 / 1000;
    const rd = {
      'Time (s)': +(j * s.dur * 3600 / 19).toFixed(1),
      'Pressure (kN)': +Math.max(0, pressure).toFixed(2),
      'Axial Strain (×10⁻⁵)': +axStrain.toFixed(2),
      'Lateral Strain (×10⁻⁵)': +latStrain.toFixed(2),
      'Stress (MPa)': +Math.max(0, stress).toFixed(3),
    };
    db.prepare('INSERT INTO raw_data (specimen_id,row_index,data_json) VALUES (?,?,?)').run(info.lastInsertRowid, j, JSON.stringify(rd));
  }
  console.log(`Inserted ${s.no}`);
});

console.log('Longyou Sandstone J3 UCS mock data inserted successfully.');
