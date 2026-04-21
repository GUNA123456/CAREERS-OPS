const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const Joi = require('joi');
const axios = require('axios');
require('dotenv').config();
require('express-async-errors');

const { authenticateToken } = require('../../shared/auth');
const validate = require('../../shared/validate');
const logger = require('../../shared/logger')('applications');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/applications-db';
const STATS_URL = process.env.STATS_URL || 'http://localhost:4005';

mongoose.connect(MONGO_URL)
  .then(() => logger.info('Connected to MongoDB'))
  .catch((err) => logger.error('MongoDB connection failed', { error: err.message }));

// Schemas
const applicationSchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  company_name: { type: String, required: true },
  position_title: { type: String, required: true },
  job_link: String,
  applied_date: { type: Date, required: true },
  status: {
    type: String,
    enum: ['applied', 'phone_screen', 'technical', 'hr', 'offer', 'rejected', 'withdrawn'],
    default: 'applied',
    index: true
  },
  salary_min: Number,
  salary_max: Number,
  location: String,
  job_description: String,
  notes: String,
  tags: String,
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});

const interviewSchema = new mongoose.Schema({
  application_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
  user_id: { type: String, required: true, index: true },
  interview_type: { type: String, enum: ['phone', 'technical', 'hr', 'final', 'other'], required: true },
  scheduled_date: { type: Date, required: true },
  interviewer_name: String,
  interviewer_email: String,
  company: String,
  feedback: String,
  result: { type: String, enum: ['passed', 'failed', 'pending', 'scheduled'], default: 'scheduled' },
  notes: String,
  preparation_notes: String,
  rating: { type: Number, min: 1, max: 5 },
  created_at: { type: Date, default: Date.now },
});

const Application = mongoose.model('Application', applicationSchema);
const Interview = mongoose.model('Interview', interviewSchema);

// Log activity to stats service (fire-and-forget)
async function logActivity(userId, type, description, token) {
  try {
    await axios.post(`${STATS_URL}/activity`, {
      user_id: userId, activity_type: type, description
    }, { headers: { Authorization: `Bearer ${token}` }, timeout: 2000 });
  } catch (err) {
    logger.warn('Failed to log activity', { error: err.message });
  }
}

// Validation
const applicationValidation = Joi.object({
  company_name: Joi.string().max(255).required(),
  position_title: Joi.string().max(255).required(),
  job_link: Joi.string().uri().allow('').optional(),
  applied_date: Joi.date().required(),
  status: Joi.string().valid('applied', 'phone_screen', 'technical', 'hr', 'offer', 'rejected', 'withdrawn'),
  salary_min: Joi.number().positive().allow(null),
  salary_max: Joi.number().positive().allow(null),
  location: Joi.string().max(255).allow(''),
  job_description: Joi.string().allow(''),
  notes: Joi.string().allow(''),
  tags: Joi.string().max(255).allow(''),
});

// Health
app.get('/health', (req, res) => {
  res.json({
    service: 'applications',
    status: mongoose.connection.readyState === 1 ? 'OK' : 'DEGRADED',
    timestamp: new Date().toISOString()
  });
});

app.use(authenticateToken);

// ==================== APPLICATIONS ====================

app.get('/', async (req, res) => {
  const { status, limit = 50, offset = 0 } = req.query;
  const query = { user_id: req.user.id };
  if (status) query.status = status;

  const [data, total] = await Promise.all([
    Application.find(query).sort({ applied_date: -1 }).limit(parseInt(limit)).skip(parseInt(offset)),
    Application.countDocuments(query),
  ]);

  res.json({ data: data.map(d => ({ id: d._id.toString(), ...d.toObject(), _id: undefined })), total });
});

app.get('/:id', async (req, res) => {
  const app = await Application.findOne({ _id: req.params.id, user_id: req.user.id });
  if (!app) return res.status(404).json({ error: 'Application not found' });
  res.json({ id: app._id.toString(), ...app.toObject(), _id: undefined });
});

app.post('/', validate(applicationValidation), async (req, res) => {
  const newApp = await Application.create({ ...req.body, user_id: req.user.id });
  logActivity(req.user.id, 'application_created', `Applied to ${req.body.company_name} - ${req.body.position_title}`, req.headers.authorization?.split(' ')[1]);
  res.status(201).json({ id: newApp._id.toString(), ...newApp.toObject(), _id: undefined });
});

app.put('/:id', async (req, res) => {
  const updated = await Application.findOneAndUpdate(
    { _id: req.params.id, user_id: req.user.id },
    { ...req.body, updated_at: new Date() },
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Application not found' });

  if (req.body.status) {
    logActivity(req.user.id, 'status_changed', `Status changed to ${req.body.status}`, req.headers.authorization?.split(' ')[1]);
  }
  res.json({ id: updated._id.toString(), ...updated.toObject(), _id: undefined });
});

app.delete('/:id', async (req, res) => {
  const deleted = await Application.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  if (!deleted) return res.status(404).json({ error: 'Application not found' });
  res.json({ message: 'Application deleted' });
});

// ==================== INTERVIEWS (nested) ====================

app.get('/interviews/all', async (req, res) => {
  const { upcoming, application_id } = req.query;
  const query = { user_id: req.user.id };
  if (application_id) query.application_id = application_id;
  if (upcoming === 'true') query.scheduled_date = { $gte: new Date() };

  const interviews = await Interview.find(query).sort({ scheduled_date: 1 });

  // Enrich with company/role
  const appIds = [...new Set(interviews.map(i => i.application_id.toString()))];
  const apps = await Application.find({ _id: { $in: appIds } });
  const appMap = apps.reduce((m, a) => { m[a._id.toString()] = a; return m; }, {});

  res.json(interviews.map(i => ({
    id: i._id.toString(),
    ...i.toObject(),
    _id: undefined,
    company_name: appMap[i.application_id.toString()]?.company_name,
    position_title: appMap[i.application_id.toString()]?.position_title,
  })));
});

app.post('/interviews', async (req, res) => {
  const { application_id } = req.body;
  const app = await Application.findOne({ _id: application_id, user_id: req.user.id });
  if (!app) return res.status(404).json({ error: 'Application not found' });

  const interview = await Interview.create({ ...req.body, user_id: req.user.id });
  res.status(201).json({ id: interview._id.toString(), ...interview.toObject(), _id: undefined });
});

app.put('/interviews/:id', async (req, res) => {
  const updated = await Interview.findOneAndUpdate(
    { _id: req.params.id, user_id: req.user.id },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Interview not found' });
  res.json({ id: updated._id.toString(), ...updated.toObject(), _id: undefined });
});

app.delete('/interviews/:id', async (req, res) => {
  const deleted = await Interview.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  if (!deleted) return res.status(404).json({ error: 'Interview not found' });
  res.json({ message: 'Interview deleted' });
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message });
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 4002;
app.listen(PORT, () => logger.info(`Applications service listening on port ${PORT}`));
