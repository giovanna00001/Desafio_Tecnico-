const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');
const spec = require('./swagger');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));
app.get('/api-docs.json', (req, res) => res.json(spec));
app.use('/api', routes);

// Serve the built React app when available (production / Heroku)
const staticDir = process.env.STATIC_DIR;
if (staticDir && fs.existsSync(staticDir)) {
  app.use(express.static(staticDir));
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(staticDir, 'index.html')));
}

app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found' }));

// Central error handler (maps PostgreSQL errors to HTTP codes)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.code === '23505') return res.status(409).json({ error: 'Duplicate value for a unique field' });
  if (err.code === '23503') {
    const missingRef = /is not present/i.test(err.detail || '');
    return res.status(missingRef ? 400 : 409).json({
      error: missingRef ? 'Referenced record does not exist' : 'Record is referenced by other records',
    });
  }
  if (err.code === '23514' || err.code === '22P02' || err.code === '22001') {
    return res.status(400).json({ error: 'Invalid value' });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
