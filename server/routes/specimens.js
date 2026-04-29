const express = require('express');
const router = express.Router();
const db = require('../db');

// --- Raw Data (static paths MUST be registered before dynamic /:id) ---

// PUT update raw data row
router.put('/rawdata/:rowId', (req, res) => {
  db.prepare('UPDATE raw_data SET data_json=? WHERE id=?').run(JSON.stringify(req.body.data||{}), req.params.rowId);
  res.json({ success: true });
});

// DELETE raw data row
router.delete('/rawdata/:rowId', (req, res) => {
  db.prepare('DELETE FROM raw_data WHERE id=?').run(req.params.rowId);
  res.json({ success: true });
});

// GET all specimens for a test type
router.get('/:testType', (req, res) => {
  const project = db.prepare('SELECT id FROM projects LIMIT 1').get();
  const specimens = db.prepare('SELECT * FROM specimens WHERE project_id=? AND test_type=? ORDER BY created_at').all(project.id, req.params.testType);
  specimens.forEach(s => {
    s.fields = JSON.parse(s.fields_json);
    s.results = JSON.parse(s.results_json);
    delete s.fields_json;
    delete s.results_json;
  });
  res.json(specimens);
});

// POST create specimen
router.post('/:testType', (req, res) => {
  const project = db.prepare('SELECT id FROM projects LIMIT 1').get();
  const { specimen_no, fields, results } = req.body;
  const info = db.prepare('INSERT INTO specimens (project_id, test_type, specimen_no, fields_json, results_json) VALUES (?,?,?,?,?)')
    .run(project.id, req.params.testType, specimen_no||'', JSON.stringify(fields||{}), JSON.stringify(results||{}));
  const specimen = db.prepare('SELECT * FROM specimens WHERE id=?').get(info.lastInsertRowid);
  specimen.fields = JSON.parse(specimen.fields_json);
  specimen.results = JSON.parse(specimen.results_json);
  delete specimen.fields_json;
  delete specimen.results_json;
  res.json(specimen);
});

// GET raw data for a specimen
router.get('/:specimenId/rawdata', (req, res) => {
  const rows = db.prepare('SELECT * FROM raw_data WHERE specimen_id=? ORDER BY row_index').all(req.params.specimenId);
  rows.forEach(r => { r.data = JSON.parse(r.data_json); delete r.data_json; });
  res.json(rows);
});

// POST add raw data row
router.post('/:specimenId/rawdata', (req, res) => {
  const { row_index, data } = req.body;
  const info = db.prepare('INSERT INTO raw_data (specimen_id, row_index, data_json) VALUES (?,?,?)')
    .run(req.params.specimenId, row_index||0, JSON.stringify(data||{}));
  res.json({ id: info.lastInsertRowid });
});

// PUT update specimen
router.put('/:id', (req, res) => {
  const { specimen_no, fields, results, image_data, image_type } = req.body;
  db.prepare('UPDATE specimens SET specimen_no=?, fields_json=?, results_json=?, image_data=COALESCE(?,image_data), image_type=COALESCE(?,image_type) WHERE id=?')
    .run(specimen_no||'', JSON.stringify(fields||{}), JSON.stringify(results||{}), image_data||null, image_type||null, req.params.id);
  res.json({ success: true });
});

// DELETE specimen
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM raw_data WHERE specimen_id=?').run(req.params.id);
  db.prepare('DELETE FROM specimens WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
