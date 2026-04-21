const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
require('express-async-errors');

const pool = require('./config/db');

// Route imports
const authRoutes = require('./routes/auth');
const applicationRoutes = require('./routes/applications');
const interviewRoutes = require('./routes/interviews');
const skillRoutes = require('./routes/skills');
const certificationRoutes = require('./routes/certifications');
const networkingRoutes = require('./routes/networking');
const learningGoalRoutes = require('./routes/learning-goals');
const projectRoutes = require('./routes/projects');
const statsRoutes = require('./routes/stats');
const activityRoutes = require('./routes/activity');
const syncRoutes = require('./routes/sync');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'OK', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'ERROR', database: 'disconnected', timestamp: new Date().toISOString() });
  }
});

// Root endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'Career-Ops Dashboard API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      applications: '/api/applications',
      interviews: '/api/interviews',
      skills: '/api/skills',
      certifications: '/api/certifications',
      networking: '/api/networking',
      'learning-goals': '/api/learning-goals',
      projects: '/api/projects',
      stats: '/api/stats',
      activity: '/api/activity',
    },
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/certifications', certificationRoutes);
app.use('/api/networking', networkingRoutes);
app.use('/api/learning-goals', learningGoalRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/sync', syncRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Career-Ops API Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📍 API docs: http://localhost:${PORT}/api`);
});

module.exports = app;
