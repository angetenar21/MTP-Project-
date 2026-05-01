const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all calculation logs
router.get('/history', (req, res) => {
  try {
    const logs = db.prepare('SELECT * FROM calculation_logs ORDER BY created_at DESC LIMIT 50').all();
    
    // Parse JSON
    const parsedLogs = logs.map(l => ({
      ...l,
      dimensions: JSON.parse(l.dimensions_json || '{}'),
      results: JSON.parse(l.results_json || '{}')
    }));

    res.json(parsedLogs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST a new calculation log
router.post('/history', (req, res) => {
  const { test_type, dimensions, results } = req.body;
  try {
    const stmt = db.prepare(`
      INSERT INTO calculation_logs (test_type, dimensions_json, results_json)
      VALUES (?, ?, ?)
    `);
    const info = stmt.run(
      test_type,
      JSON.stringify(dimensions || {}),
      JSON.stringify(results || [])
    );
    res.json({ id: info.lastInsertRowid, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE a log
router.delete('/history/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM calculation_logs WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
