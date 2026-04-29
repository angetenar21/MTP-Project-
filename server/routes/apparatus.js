const express = require('express');
const router = express.Router();
const db = require('../db');

// GET apparatus for a test type
router.get('/:testType', (req, res) => {
  const project = db.prepare('SELECT id FROM projects LIMIT 1').get();
  let app = db.prepare('SELECT * FROM apparatus WHERE project_id=? AND test_type=?').get(project.id, req.params.testType);
  if (!app) {
    const info = db.prepare('INSERT INTO apparatus (project_id, test_type) VALUES (?,?)').run(project.id, req.params.testType);
    app = db.prepare('SELECT * FROM apparatus WHERE id=?').get(info.lastInsertRowid);
  }
  res.json(app);
});

// PUT update apparatus
router.put('/:testType', (req, res) => {
  const project = db.prepare('SELECT id FROM projects LIMIT 1').get();
  const a = req.body;
  let existing = db.prepare('SELECT id FROM apparatus WHERE project_id=? AND test_type=?').get(project.id, req.params.testType);
  if (!existing) {
    db.prepare('INSERT INTO apparatus (project_id, test_type, apparatus_name, apparatus_type, measuring_span, calibration_info) VALUES (?,?,?,?,?,?)')
      .run(project.id, req.params.testType, a.apparatus_name||'', a.apparatus_type||'', a.measuring_span||'', a.calibration_info||'');
  } else {
    db.prepare('UPDATE apparatus SET apparatus_name=?, apparatus_type=?, measuring_span=?, calibration_info=? WHERE id=?')
      .run(a.apparatus_name||'', a.apparatus_type||'', a.measuring_span||'', a.calibration_info||'', existing.id);
  }
  res.json({ success: true });
});

module.exports = router;
