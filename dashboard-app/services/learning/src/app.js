const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
require('dotenv').config();
require('express-async-errors');

const { authenticateToken } = require('../../shared/auth');
const logger = require('../../shared/logger')('learning');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/learning-db';
mongoose.connect(MONGO_URL)
  .then(() => logger.info('Connected to MongoDB'))
  .catch((err) => logger.error('MongoDB connection failed', { error: err.message }));

// Schemas
const goalSchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  goal_title: { type: String, required: true },
  description: String,
  target_date: Date,
  status: { type: String, enum: ['active', 'completed', 'paused', 'abandoned'], default: 'active' },
  progress_percent: { type: Number, min: 0, max: 100, default: 0 },
  category: String,
  priority: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});

const projectSchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  project_name: { type: String, required: true },
  description: String,
  technologies: String,
  repo_link: String,
  live_link: String,
  start_date: Date,
  end_date: Date,
  status: { type: String, enum: ['planning', 'in_progress', 'completed', 'on_hold'], default: 'planning' },
  impact_summary: String,
  created_at: { type: Date, default: Date.now },
});

const contactSchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  contact_name: { type: String, required: true },
  company: String,
  role: String,
  email: String,
  linkedin_url: String,
  contact_date: { type: Date, required: true },
  connection_method: { type: String, enum: ['linkedin', 'referral', 'conference', 'cold_email', 'twitter', 'other'] },
  follow_up_date: Date,
  follow_up_completed: { type: Boolean, default: false },
  notes: String,
  created_at: { type: Date, default: Date.now },
});

const Goal = mongoose.model('Goal', goalSchema);
const Project = mongoose.model('Project', projectSchema);
const Contact = mongoose.model('Contact', contactSchema);

app.get('/health', (req, res) => {
  res.json({
    service: 'learning',
    status: mongoose.connection.readyState === 1 ? 'OK' : 'DEGRADED',
    timestamp: new Date().toISOString()
  });
});

app.use(authenticateToken);

// ==================== LEARNING GOALS ====================

app.get('/goals', async (req, res) => {
  const query = { user_id: req.user.id };
  if (req.query.status) query.status = req.query.status;
  if (req.query.category) query.category = req.query.category;
  const goals = await Goal.find(query).sort({ priority: -1, target_date: 1 });
  res.json(goals.map(g => ({ id: g._id.toString(), ...g.toObject(), _id: undefined })));
});

app.post('/goals', async (req, res) => {
  const goal = await Goal.create({ ...req.body, user_id: req.user.id });
  res.status(201).json({ id: goal._id.toString(), ...goal.toObject(), _id: undefined });
});

app.put('/goals/:id', async (req, res) => {
  const updated = await Goal.findOneAndUpdate(
    { _id: req.params.id, user_id: req.user.id },
    { ...req.body, updated_at: new Date() },
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Goal not found' });
  res.json({ id: updated._id.toString(), ...updated.toObject(), _id: undefined });
});

app.delete('/goals/:id', async (req, res) => {
  const deleted = await Goal.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  if (!deleted) return res.status(404).json({ error: 'Goal not found' });
  res.json({ message: 'Goal deleted' });
});

// ==================== PROJECTS ====================

app.get('/projects', async (req, res) => {
  const query = { user_id: req.user.id };
  if (req.query.status) query.status = req.query.status;
  const projects = await Project.find(query).sort({ start_date: -1 });
  res.json(projects.map(p => ({ id: p._id.toString(), ...p.toObject(), _id: undefined })));
});

app.post('/projects', async (req, res) => {
  const project = await Project.create({ ...req.body, user_id: req.user.id });
  res.status(201).json({ id: project._id.toString(), ...project.toObject(), _id: undefined });
});

app.put('/projects/:id', async (req, res) => {
  const updated = await Project.findOneAndUpdate(
    { _id: req.params.id, user_id: req.user.id },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Project not found' });
  res.json({ id: updated._id.toString(), ...updated.toObject(), _id: undefined });
});

app.delete('/projects/:id', async (req, res) => {
  const deleted = await Project.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  if (!deleted) return res.status(404).json({ error: 'Project not found' });
  res.json({ message: 'Project deleted' });
});

// ==================== NETWORKING ====================

app.get('/networking', async (req, res) => {
  const query = { user_id: req.user.id };
  if (req.query.pending_followup === 'true') {
    query.follow_up_completed = false;
    query.follow_up_date = { $ne: null, $lte: new Date() };
  }
  const contacts = await Contact.find(query).sort({ contact_date: -1 });
  res.json(contacts.map(c => ({ id: c._id.toString(), ...c.toObject(), _id: undefined })));
});

app.post('/networking', async (req, res) => {
  const contact = await Contact.create({ ...req.body, user_id: req.user.id });
  res.status(201).json({ id: contact._id.toString(), ...contact.toObject(), _id: undefined });
});

app.put('/networking/:id', async (req, res) => {
  const updated = await Contact.findOneAndUpdate(
    { _id: req.params.id, user_id: req.user.id },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Contact not found' });
  res.json({ id: updated._id.toString(), ...updated.toObject(), _id: undefined });
});

app.delete('/networking/:id', async (req, res) => {
  const deleted = await Contact.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  if (!deleted) return res.status(404).json({ error: 'Contact not found' });
  res.json({ message: 'Contact deleted' });
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message });
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 4004;
app.listen(PORT, () => logger.info(`Learning service listening on port ${PORT}`));
