const express = require('express');
const router = express.Router();
const db = require('../db');
const { create } = require('xmlbuilder2');
const XLSX = require('xlsx');

function getProjectAndSpecimens(testType) {
  const project = db.prepare('SELECT * FROM projects LIMIT 1').get();
  const apparatus = db.prepare('SELECT * FROM apparatus WHERE project_id=? AND test_type=?').get(project.id, testType);
  const specimens = db.prepare('SELECT * FROM specimens WHERE project_id=? AND test_type=? ORDER BY created_at').all(project.id, testType);
  specimens.forEach(s => {
    s.fields = JSON.parse(s.fields_json);
    s.results = JSON.parse(s.results_json);
    const rawRows = db.prepare('SELECT * FROM raw_data WHERE specimen_id=? ORDER BY row_index').all(s.id);
    s.rawData = rawRows.map(r => JSON.parse(r.data_json));
  });
  return { project, apparatus: apparatus || {}, specimens };
}

function safeVal(v) { return v === undefined || v === null || v === '' ? 'Unknown' : String(v); }
function fileName(project, testType, suffix) {
  const site = (project.project_site || 'Site').replace(/\s+/g, '');
  const rock = (project.rock_type || 'Rock').replace(/\s+/g, '');
  const code = (project.formation_code || 'Code').replace(/\s+/g, '');
  return `${site}_${rock}_${code}_${testType}${suffix}`;
}

// CSV Export
router.get('/csv/:testType', (req, res) => {
  const { project, specimens } = getProjectAndSpecimens(req.params.testType);
  if (!specimens.length) return res.status(400).json({ error: 'No specimens' });

  const fieldKeys = Object.keys(specimens[0].fields);
  const resultKeys = Object.keys(specimens[0].results);
  const headers = ['Specimen No.', ...fieldKeys, ...resultKeys];
  let csv = headers.join(',') + '\n';
  specimens.forEach(s => {
    const row = [s.specimen_no, ...fieldKeys.map(k => s.fields[k] ?? ''), ...resultKeys.map(k => s.results[k] ?? '')];
    csv += row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',') + '\n';
  });

  const name = fileName(project, req.params.testType, '_results.csv');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  res.send(csv);
});

// XML Export — ISRM Appendix 5 compliant structure
router.get('/xml/:testType', (req, res) => {
  const { project, apparatus, specimens } = getProjectAndSpecimens(req.params.testType);

  const root = create({ version: '1.0', encoding: 'UTF-8' }).ele('Test');
  root.ele('TestMethod').txt(req.params.testType);

  // ApparatusInformation
  const ai = root.ele('ApparatusInformation');
  ai.ele('ApparatusName').txt(safeVal(apparatus.apparatus_name));
  ai.ele('ApparatusType').txt(safeVal(apparatus.apparatus_type));
  ai.ele('MeasuringSpan').txt(safeVal(apparatus.measuring_span));
  ai.ele('CalibrationInformation').txt(safeVal(apparatus.calibration_info));

  // RockInformation
  const ri = root.ele('RockInformation');
  ri.ele('RockType').txt(safeVal(project.rock_type));
  ri.ele('Lithology').txt(safeVal(project.lithology));
  ri.ele('FormationCode').txt(safeVal(project.formation_code));
  ri.ele('WeatheringAlteration').txt(safeVal(project.weathering_alteration));

  // SampleSource
  const ss = root.ele('SampleSource');
  ss.ele('ProjectName').txt(safeVal(project.project_name));
  ss.ele('ProjectSite').txt(safeVal(project.project_site));
  ss.ele('Orientation').txt(safeVal(project.orientation));
  ss.ele('SampleDate').txt(safeVal(project.sample_date));
  ss.ele('SamplingMethod').txt(safeVal(project.sampling_method));
  ss.ele('NumberOfSpecimens').txt(String(specimens.length));

  const gl = ss.ele('GeographicLocation');
  if (project.geo_mode === 'drillhole') {
    gl.ele('DrillholeID').txt(safeVal(project.drillhole_id));
    gl.ele('DownHolePosition').txt(safeVal(project.down_hole_position));
  } else {
    gl.ele('Xcoordinate').txt(safeVal(project.x_coord));
    gl.ele('Ycoordinate').txt(safeVal(project.y_coord));
    gl.ele('Zcoordinate').txt(safeVal(project.z_coord));
  }

  // Specimen elements (maxOccurs="unbounded")
  specimens.forEach(s => {
    const sp = root.ele('Specimen');
    sp.ele('SpecimenNo').txt(safeVal(s.specimen_no));

    // SpecimenSize
    const sz = sp.ele('SpecimenSize');
    sz.ele('Diameter').txt(safeVal(s.fields.diameter));
    sz.ele('Height').txt(safeVal(s.fields.height || s.fields.thickness));
    sz.ele('EndsFlatness').txt(safeVal(s.fields.ends_flatness));
    sz.ele('SidesSmoothness').txt(safeVal(s.fields.sides_smoothness));

    // Specimen-level fields
    sp.ele('WaterContent').txt(safeVal(s.fields.water_content));
    sp.ele('SaturationDegree').txt(safeVal(s.fields.saturation_degree));
    sp.ele('TestDate').txt(safeVal(s.fields.test_date));
    sp.ele('TestDuration').txt(safeVal(s.fields.test_duration));
    sp.ele('LoadingRate').txt(safeVal(s.fields.loading_rate));
    sp.ele('LoadingOrientation').txt(safeVal(s.fields.loading_orientation));
    sp.ele('FailureType').txt(safeVal(s.fields.failure_type || s.fields.failure_mode));

    // ResultParameters
    const rp = sp.ele('ResultParameters');
    if (s.results.ucs !== undefined) rp.ele('UCS').txt(String(s.results.ucs));
    if (s.fields.youngs_modulus !== undefined) rp.ele('YoungsModulus').txt(String(s.fields.youngs_modulus));
    if (s.fields.poissons_ratio !== undefined) rp.ele('PoissonsRatio').txt(String(s.fields.poissons_ratio));
    if (s.fields.modulus_method !== undefined) rp.ele('ModulusMethod').txt(safeVal(s.fields.modulus_method));
    if (s.fields.axial_level !== undefined) rp.ele('AxialLevel').txt(String(s.fields.axial_level));
    // Also include all calculated result keys
    Object.entries(s.results).forEach(([key, val]) => {
      if (!['ucs'].includes(key)) {
        const safeK = key.replace(/[^a-zA-Z0-9_]/g, '_');
        rp.ele(safeK).txt(String(val));
      }
    });

    // OriginalTestingData
    if (s.rawData && s.rawData.length) {
      const otd = sp.ele('OriginalTestingData');
      s.rawData.forEach(rd => {
        const row = otd.ele('Row');
        // Use canonical column names
        if (rd['Time (s)'] !== undefined) row.ele('Time').txt(String(rd['Time (s)']));
        if (rd['Pressure (kN)'] !== undefined) row.ele('Pressure').txt(String(rd['Pressure (kN)']));
        if (rd['Axial Strain (×10⁻⁵)'] !== undefined) row.ele('AxialStrain').txt(String(rd['Axial Strain (×10⁻⁵)']));
        if (rd['Lateral Strain (×10⁻⁵)'] !== undefined) row.ele('LateralStrain').txt(String(rd['Lateral Strain (×10⁻⁵)']));
        if (rd['Stress (MPa)'] !== undefined) row.ele('Stress').txt(String(rd['Stress (MPa)']));
        // Fallback: add any other keys
        Object.entries(rd).forEach(([k, v]) => {
          const canonical = ['Time (s)', 'Pressure (kN)', 'Axial Strain (×10⁻⁵)', 'Lateral Strain (×10⁻⁵)', 'Stress (MPa)'];
          if (!canonical.includes(k)) {
            const safeK = k.replace(/[^a-zA-Z0-9_.-]/g, '_').replace(/^[^a-zA-Z_]/, '_$&');
            row.ele(safeK).txt(String(v));
          }
        });
      });
    }

    // Administrative info per specimen
    sp.ele('TestedBy').txt(safeVal(project.tested_by));
    sp.ele('CheckedBy').txt(safeVal(project.checked_by));
    sp.ele('LabName').txt(safeVal(project.lab_name));
    sp.ele('Email').txt(safeVal(project.email));
    sp.ele('AccreditingBody').txt(safeVal(project.accrediting_body));
    sp.ele('Remarks').txt(safeVal(project.remarks));
  });

  const xml = root.end({ prettyPrint: true });
  const name = fileName(project, req.params.testType, '.xml');
  res.setHeader('Content-Type', 'application/xml');
  res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  res.send(xml);
});

// AGS4NZ Export (UCS only) — Section 5 / Appendix 5.4
router.get('/ags/:testType', (req, res) => {
  if (req.params.testType !== 'UCS') return res.status(400).json({ error: 'AGS4NZ only for UCS' });
  const { project, apparatus, specimens } = getProjectAndSpecimens('UCS');

  let lines = [];

  // GROUP PROJ
  lines.push('"GROUP","PROJ"');
  lines.push('"HEADING","PROJ_NAME","PROJ_LOC"');
  lines.push('"UNIT","","m"');
  lines.push('"TYPE","X","X"');
  lines.push(`"DATA","${safeVal(project.project_name)}","${safeVal(project.project_site)}"`);
  lines.push('');

  // GROUP RUCS
  lines.push('"GROUP","RUCS"');
  lines.push('"HEADING","LOCA_ID","SAMP_TOP","SAMP_TYPE","SPEC_REF","SPEC_DESC","SPEC_PREP","RUCS_SDIA","RUCS_LEN","RUCS_MC","RUCS_DURN","RUCS_STRA","RUCS_UCS","RUCS_MODE","RUCS_E","RUCS_MU","RUCS_ESTR","RUCS_ETYP","RUCS_MACH","RUCS_REM","RUCS_METH","RUCS_LAB","RUCS_CRED","TEST_STAT"');
  lines.push('"UNIT","","m","","","","","mm","mm","%","hm","MPa/s","MPa","","GPa","","","%","","","","","",""');
  lines.push('"TYPE","ID","2DP","PA","ID","X","X","1DP","1DP","1DP","T","1DP","3FS","X","3FS","2DP","X","PA","X","X","X","X","X","X"');

  specimens.forEach(s => {
    const f = s.fields;
    const r = s.results;
    const estr = f.axial_level ? `0-${f.axial_level}%UCS` : '0-50%UCS';
    lines.push(`"DATA","${safeVal(project.drillhole_id || project.project_site)}","${safeVal(project.down_hole_position || '0.00')}","U","${safeVal(s.specimen_no)}","${safeVal(project.rock_type)}","Prepared per ISRM","${safeVal(f.diameter)}","${safeVal(f.height)}","${safeVal(f.water_content)}","${safeVal(f.test_duration)}","${safeVal(f.loading_rate)}","${safeVal(r.ucs)}","${safeVal(f.failure_type)}","${safeVal(f.youngs_modulus)}","${safeVal(f.poissons_ratio)}","${estr}","${safeVal(f.modulus_method)}","${safeVal(apparatus.apparatus_type)}","${safeVal(project.remarks)}","ISRM Suggested Method","${safeVal(project.lab_name)}","${safeVal(project.accrediting_body)}","checked"`);
  });

  const name = fileName(project, 'UCS', '_(AGS4NZ).txt');
  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  res.send(lines.join('\n'));
});

// Excel Export
router.get('/excel/:testType', (req, res) => {
  const { project, specimens } = getProjectAndSpecimens(req.params.testType);
  if (!specimens.length) return res.status(400).json({ error: 'No specimens' });

  const wb = XLSX.utils.book_new();
  const fieldKeys = Object.keys(specimens[0].fields);
  const resultKeys = Object.keys(specimens[0].results);
  const headers = ['Specimen No.', ...fieldKeys, ...resultKeys];
  const data = specimens.map(s => [s.specimen_no, ...fieldKeys.map(k => s.fields[k] ?? ''), ...resultKeys.map(k => s.results[k] ?? '')]);
  const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
  XLSX.utils.book_append_sheet(wb, ws, req.params.testType);

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  const name = fileName(project, req.params.testType, '.xlsx');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  res.send(buf);
});

module.exports = router;
