const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();
require('express-async-errors');

const { authenticateToken } = require('../../shared/auth');
const logger = require('../../shared/logger')('stats');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/stats-db';
const APPS_URL = process.env.APPS_URL || 'http://localhost:4002';
const SKILLS_URL = process.env.SKILLS_URL || 'http://localhost:4003';
const LEARNING_URL = process.env.LEARNING_URL || 'http://localhost:4004';

mongoose.connect(MONGO_URL)
  .then(() => logger.info('Connected to MongoDB'))
  .catch((err) => logger.error('MongoDB connection failed', { error: err.message }));

// Activity log is owned by stats service
const activitySchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  activity_type: String,
  entity_type: String,
  entity_id: String,
  description: String,
  created_at: { type: Date, default: Date.now },
});

const Activity = mongoose.model('Activity', activitySchema);

app.get('/health', (req, res) => {
  res.json({
    service: 'stats',
    status: mongoose.connection.readyState === 1 ? 'OK' : 'DEGRADED',
    timestamp: new Date().toISOString()
  });
});

// POST /activity — internal endpoint for other services to log events
app.post('/activity', authenticateToken, async (req, res) => {
  const { activity_type, entity_type, entity_id, description } = req.body;
  await Activity.create({
    user_id: req.user.id,
    activity_type, entity_type, entity_id, description
  });
  res.status(201).json({ success: true });
});

// All other endpoints require auth
app.use(authenticateToken);

// Helper: make authenticated request to another service
async function callService(url, token) {
  try {
    const { data } = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 5000
    });
    return data;
  } catch (err) {
    logger.warn('Service call failed', { url, error: err.message });
    return null;
  }
}

// GET /overview — aggregate stats from all services
app.get('/overview', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const userId = req.user.id;

  const [applications, interviews, skills, goals, projects, certifications, networking] = await Promise.all([
    callService(`${APPS_URL}/?limit=1000`, token),
    callService(`${APPS_URL}/interviews/all`, token),
    callService(`${SKILLS_URL}/skills`, token),
    callService(`${LEARNING_URL}/goals`, token),
    callService(`${LEARNING_URL}/projects`, token),
    callService(`${SKILLS_URL}/certifications`, token),
    callService(`${LEARNING_URL}/networking`, token),
  ]);

  const apps = applications?.data || [];
  const now = new Date();

  res.json({
    applications: {
      total: apps.length,
      applied: apps.filter(a => a.status === 'applied').length,
      phone_screen: apps.filter(a => a.status === 'phone_screen').length,
      technical: apps.filter(a => a.status === 'technical').length,
      hr: apps.filter(a => a.status === 'hr').length,
      offers: apps.filter(a => a.status === 'offer').length,
      rejected: apps.filter(a => a.status === 'rejected').length,
      withdrawn: apps.filter(a => a.status === 'withdrawn').length,
    },
    interviews: {
      total: (interviews || []).length,
      upcoming: (interviews || []).filter(i => new Date(i.scheduled_date) >= now).length,
      passed: (interviews || []).filter(i => i.result === 'passed').length,
      failed: (interviews || []).filter(i => i.result === 'failed').length,
    },
    skills: {
      total: (skills || []).length,
      avg_mastery: (skills || []).length > 0
        ? (skills || []).reduce((sum, s) => sum + (s.mastery_percent || 0), 0) / skills.length
        : 0,
    },
    learning_goals: {
      total: (goals || []).length,
      active: (goals || []).filter(g => g.status === 'active').length,
      completed: (goals || []).filter(g => g.status === 'completed').length,
      avg_progress: (goals || []).length > 0
        ? (goals || []).reduce((sum, g) => sum + (g.progress_percent || 0), 0) / goals.length
        : 0,
    },
    projects: {
      total: (projects || []).length,
      in_progress: (projects || []).filter(p => p.status === 'in_progress').length,
      completed: (projects || []).filter(p => p.status === 'completed').length,
    },
    certifications: {
      total: (certifications || []).length,
      active: (certifications || []).filter(c => c.is_active).length,
      expiring_soon: (certifications || []).filter(c =>
        c.expiry_date && new Date(c.expiry_date) > now &&
        (new Date(c.expiry_date) - now) < 30 * 24 * 60 * 60 * 1000
      ).length,
    },
    networking: {
      total: (networking || []).length,
      pending_followups: (networking || []).filter(n =>
        !n.follow_up_completed && n.follow_up_date && new Date(n.follow_up_date) <= now
      ).length,
    },
  });
});

// GET /funnel
app.get('/funnel', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const data = await callService(`${APPS_URL}/?limit=1000`, token);
  const apps = data?.data || [];
  const counts = apps.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});
  res.json(Object.entries(counts).map(([status, count]) => ({ status, count })));
});

// GET /weekly
app.get('/weekly', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const data = await callService(`${APPS_URL}/?limit=1000`, token);
  const apps = data?.data || [];

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 84);

  const weekly = {};
  apps.forEach(a => {
    const d = new Date(a.applied_date);
    if (d >= cutoff) {
      const monday = new Date(d);
      monday.setDate(d.getDate() - d.getDay() + 1);
      monday.setHours(0, 0, 0, 0);
      const key = monday.toISOString();
      weekly[key] = (weekly[key] || 0) + 1;
    }
  });

  res.json(Object.entries(weekly).sort().map(([week, count]) => ({ week, count })));
});

// GET /activity — recent activity feed
app.get('/activity', async (req, res) => {
  const { limit = 20, offset = 0 } = req.query;
  const [activities, total] = await Promise.all([
    Activity.find({ user_id: req.user.id }).sort({ created_at: -1 }).limit(parseInt(limit)).skip(parseInt(offset)),
    Activity.countDocuments({ user_id: req.user.id }),
  ]);
  res.json({
    data: activities.map(a => ({ id: a._id.toString(), ...a.toObject(), _id: undefined })),
    total
  });
});

// GET /activity/streak — daily activity streak
app.get('/activity/streak', async (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const activities = await Activity.aggregate([
    { $match: { user_id: req.user.id, created_at: { $gte: thirtyDaysAgo } } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } },
      count: { $sum: 1 }
    }},
    { $sort: { _id: -1 } },
  ]);

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const a of activities) {
    const day = new Date(a._id);
    day.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - day) / (1000 * 60 * 60 * 24));
    if (diffDays === streak) streak++;
    else break;
  }

  res.json({ streak, daily_activity: activities.map(a => ({ day: a._id, actions: a.count })) });
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message });
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 4005;
app.listen(PORT, () => logger.info(`Stats service listening on port ${PORT}`));
