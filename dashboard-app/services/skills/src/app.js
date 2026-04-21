const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const Joi = require('joi');
require('dotenv').config();
require('express-async-errors');

const { authenticateToken } = require('../../shared/auth');
const validate = require('../../shared/validate');
const logger = require('../../shared/logger')('skills');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/skills-db';
mongoose.connect(MONGO_URL)
  .then(() => logger.info('Connected to MongoDB'))
  .catch((err) => logger.error('MongoDB connection failed', { error: err.message }));

const skillSchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  skill_name: { type: String, required: true },
  proficiency_level: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'expert'], required: true },
  category: { type: String, index: true },
  date_acquired: Date,
  mastery_percent: { type: Number, min: 0, max: 100, default: 0 },
  notes: String,
  created_at: { type: Date, default: Date.now },
});

const certSchema = new mongoose.Schema({
  user_id: { type: String, required: true, index: true },
  cert_name: { type: String, required: true },
  issuing_org: { type: String, required: true },
  issue_date: { type: Date, required: true },
  expiry_date: Date,
  credential_id: String,
  credential_url: String,
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
});

const Skill = mongoose.model('Skill', skillSchema);
const Certification = mongoose.model('Certification', certSchema);

const skillValidation = Joi.object({
  skill_name: Joi.string().max(255).required(),
  proficiency_level: Joi.string().valid('beginner', 'intermediate', 'advanced', 'expert').required(),
  category: Joi.string().max(100).allow(''),
  date_acquired: Joi.date().allow(null),
  mastery_percent: Joi.number().integer().min(0).max(100).default(0),
  notes: Joi.string().allow(''),
});

const certValidation = Joi.object({
  cert_name: Joi.string().max(255).required(),
  issuing_org: Joi.string().max(255).required(),
  issue_date: Joi.date().required(),
  expiry_date: Joi.date().allow(null),
  credential_id: Joi.string().max(255).allow(''),
  credential_url: Joi.string().uri().allow(''),
  is_active: Joi.boolean().default(true),
});

app.get('/health', (req, res) => {
  res.json({
    service: 'skills',
    status: mongoose.connection.readyState === 1 ? 'OK' : 'DEGRADED',
    timestamp: new Date().toISOString()
  });
});

app.use(authenticateToken);

// ==================== SKILLS ====================

app.get('/skills', async (req, res) => {
  const query = { user_id: req.user.id };
  if (req.query.category) query.category = req.query.category;
  const skills = await Skill.find(query).sort({ category: 1, skill_name: 1 });
  res.json(skills.map(s => ({ id: s._id.toString(), ...s.toObject(), _id: undefined })));
});

app.post('/skills', validate(skillValidation), async (req, res) => {
  const skill = await Skill.create({ ...req.body, user_id: req.user.id });
  res.status(201).json({ id: skill._id.toString(), ...skill.toObject(), _id: undefined });
});

app.put('/skills/:id', async (req, res) => {
  const updated = await Skill.findOneAndUpdate(
    { _id: req.params.id, user_id: req.user.id },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Skill not found' });
  res.json({ id: updated._id.toString(), ...updated.toObject(), _id: undefined });
});

app.delete('/skills/:id', async (req, res) => {
  const deleted = await Skill.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  if (!deleted) return res.status(404).json({ error: 'Skill not found' });
  res.json({ message: 'Skill deleted' });
});

// ==================== CERTIFICATIONS ====================

app.get('/certifications', async (req, res) => {
  const certs = await Certification.find({ user_id: req.user.id }).sort({ issue_date: -1 });
  res.json(certs.map(c => ({ id: c._id.toString(), ...c.toObject(), _id: undefined })));
});

app.post('/certifications', validate(certValidation), async (req, res) => {
  const cert = await Certification.create({ ...req.body, user_id: req.user.id });
  res.status(201).json({ id: cert._id.toString(), ...cert.toObject(), _id: undefined });
});

app.put('/certifications/:id', async (req, res) => {
  const updated = await Certification.findOneAndUpdate(
    { _id: req.params.id, user_id: req.user.id },
    req.body,
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Certification not found' });
  res.json({ id: updated._id.toString(), ...updated.toObject(), _id: undefined });
});

app.delete('/certifications/:id', async (req, res) => {
  const deleted = await Certification.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  if (!deleted) return res.status(404).json({ error: 'Certification not found' });
  res.json({ message: 'Certification deleted' });
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message });
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 4003;
app.listen(PORT, () => logger.info(`Skills service listening on port ${PORT}`));
