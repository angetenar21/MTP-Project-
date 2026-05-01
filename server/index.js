const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Import DB (ensures tables created)
require('./db');

// Routes
app.use('/api/project', require('./routes/project'));
app.use('/api/apparatus', require('./routes/apparatus'));
app.use('/api/specimens', require('./routes/specimens'));
app.use('/api/export', require('./routes/exports'));
app.use('/api/calculations', require('./routes/calculations'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`ISRM Server running on http://localhost:${PORT}`);
});
