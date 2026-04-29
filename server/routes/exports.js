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
  const site = safeVal(project.project_site);
  const rock = safeVal(project.rock_type);
  const code = safeVal(project.formation_code);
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

// XML Export (ISRM-compliant)
router.get('/xml/:testType', (req, res) => {
  const { project, apparatus, specimens } = getProjectAndSpecimens(req.params.testType);

  const root = create({ version: '1.0', encoding: 'UTF-8' }).ele('Test');
  root.ele('TestMethod').txt(req.params.testType);

  const ai = root.ele('ApparatusInformation');
  ai.ele('ApparatusName').txt(safeVal(apparatus.apparatus_name));
  ai.ele('ApparatusType').txt(safeVal(apparatus.apparatus_type));
  ai.ele('MeasuringSpan').txt(safeVal(apparatus.measuring_span));
  ai.ele('CalibrationInformation').txt(safeVal(apparatus.calibration_info));

  const ri = root.ele('RockInformation');
  ri.ele('RockType').txt(safeVal(project.rock_type));
  ri.ele('FormationCode').txt(safeVal(project.formation_code));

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

  specimens.forEach(s => {
    const sp = root.ele('Specimen');
    sp.ele('SpecimenNo').txt(safeVal(s.specimen_no));

    const sz = sp.ele('SpecimenSize');
    sz.ele('Diameter').txt(safeVal(s.fields.diameter));
    sz.ele('Height').txt(safeVal(s.fields.height || s.fields.thickness));

    if (s.fields.water_content !== undefined) sp.ele('NaturalWaterContent').txt(safeVal(s.fields.water_content));
    if (s.fields.saturation_degree !== undefined) sp.ele('SaturationDegree').txt(safeVal(s.fields.saturation_degree));
    if (s.fields.test_date !== undefined) sp.ele('TestDate').txt(safeVal(s.fields.test_date));
    if (s.fields.test_duration !== undefined) sp.ele('TestDuration').txt(safeVal(s.fields.test_duration));
    if (s.fields.loading_rate !== undefined) sp.ele('LoadingRate').txt(safeVal(s.fields.loading_rate));
    if (s.fields.failure_type !== undefined) sp.ele('FailureType').txt(safeVal(s.fields.failure_type));

    const rp = sp.ele('ResultParameters');
    Object.entries(s.results).forEach(([key, val]) => {
      rp.ele('Parameter', { name: key }).txt(String(val));
    });

    if (s.rawData && s.rawData.length) {
      const otd = sp.ele('OriginalTestingData');
      s.rawData.forEach(rd => {
        const row = otd.ele('Row');
        Object.entries(rd).forEach(([k, v]) => {
          const safeK = k.replace(/[^a-zA-Z0-9_.-]/g, '_').replace(/^[^a-zA-Z_]/, '_$&');
          row.ele(safeK).txt(String(v));
        });
      });
    }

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

// AGS4NZ Export (UCS only)
router.get('/ags/:testType', (req, res) => {
  if (req.params.testType !== 'UCS') return res.status(400).json({ error: 'AGS4NZ only for UCS' });
  const { project, apparatus, specimens } = getProjectAndSpecimens('UCS');

  let lines = [];
  lines.push('"GROUP","PROJ"');
  lines.push('"HEADING","PROJ_NAME","PROJ_LOC"');
  lines.push('"UNIT","",""');
  lines.push('"TYPE","X","X"');
  lines.push(`"DATA","${safeVal(project.project_name)}","${safeVal(project.project_site)}"`);
  lines.push('');
  lines.push('"GROUP","RUCS"');
  lines.push('"HEADING","LOCA_ID","SAMP_TOP","SAMP_TYPE","SPEC_REF","SPEC_DESC","SPEC_PREP","RUCS_SDIA","RUCS_LEN","RUCS_MC","RUCS_DURN","RUCS_STRA","RUCS_UCS","RUCS_MODE","RUCS_E","RUCS_MU","RUCS_ESTR","RUCS_ETYP","RUCS_MACH","RUCS_REM","RUCS_METH","RUCS_LAB","RUCS_CRED","TEST_STAT"');
  lines.push('"UNIT","ID","2DP","PA","ID","X","X","1DP","1DP","1DP","T","1DP","3FS","X","3FS","2DP","X","PA","X","X","X","X","X","X"');

  specimens.forEach(s => {
    const f = s.fields;
    const r = s.results;
    lines.push(`"DATA","${safeVal(project.drillhole_id)}","${safeVal(project.down_hole_position)}","U","${safeVal(s.specimen_no)}","${safeVal(project.rock_type)}","Prepared per ISRM","${safeVal(f.diameter)}","${safeVal(f.height)}","${safeVal(f.water_content)}","${safeVal(f.test_duration)}","${safeVal(f.loading_rate)}","${safeVal(r.ucs)}","${safeVal(f.failure_type)}","${safeVal(f.youngs_modulus)}","${safeVal(f.poissons_ratio)}","0-50%UCS","${safeVal(f.modulus_method)}","${safeVal(apparatus.apparatus_type)}","${safeVal(project.remarks)}","ISRM Suggested Method","${safeVal(project.lab_name)}","${safeVal(project.accrediting_body)}","checked"`);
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
