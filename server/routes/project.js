const express = require('express');
const router = express.Router();
const db = require('../db');

// GET project (always returns the single project)
router.get('/', (req, res) => {
  const project = db.prepare('SELECT * FROM projects LIMIT 1').get();
  res.json(project);
});

// PUT update project
router.put('/', (req, res) => {
  const p = req.body;
  const project = db.prepare('SELECT id FROM projects LIMIT 1').get();
  db.prepare(`UPDATE projects SET
    rock_type=?, lithology=?, formation_code=?, weathering_alteration=?,
    project_name=?, project_site=?,
    orientation=?, sampling_method=?, sample_date=?, tested_by=?,
    checked_by=?, lab_name=?, email=?, accrediting_body=?, remarks=?,
    geo_mode=?, x_coord=?, y_coord=?, z_coord=?,
    drillhole_id=?, down_hole_position=?, updated_at=datetime('now')
    WHERE id=?`).run(
    p.rock_type||'', p.lithology||'', p.formation_code||'', p.weathering_alteration||'',
    p.project_name||'', p.project_site||'',
    p.orientation||'', p.sampling_method||'', p.sample_date||'', p.tested_by||'',
    p.checked_by||'', p.lab_name||'', p.email||'', p.accrediting_body||'', p.remarks||'',
    p.geo_mode||'coordinate', p.x_coord||'', p.y_coord||'', p.z_coord||'',
    p.drillhole_id||'', p.down_hole_position||'', project.id
  );
  res.json({ success: true });
});

module.exports = router;
