const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Joi = require('joi');
require('dotenv').config();
require('express-async-errors');

const { authenticateToken, generateToken } = require('../../shared/auth');
const validate = require('../../shared/validate');
const logger = require('../../shared/logger')('auth');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/auth-db';
mongoose.connect(MONGO_URL)
  .then(() => logger.info('Connected to MongoDB', { url: MONGO_URL.replace(/\/\/.*@/, '//***@') }))
  .catch((err) => logger.error('MongoDB connection failed', { error: err.message }));

// User schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password_hash: { type: String, required: true },
  full_name: { type: String, required: true },
  avatar_url: String,
  bio: String,
  target_roles: String,
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  full_name: Joi.string().max(255).required(),
  target_roles: Joi.string().max(500).allow(''),
  bio: Joi.string().allow(''),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Health check
app.get('/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  res.json({
    service: 'auth',
    status: dbState === 1 ? 'OK' : 'DEGRADED',
    db: dbState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Register
app.post('/register', validate(registerSchema), async (req, res) => {
  const { email, password, full_name, target_roles, bio } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const password_hash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, password_hash, full_name, target_roles: target_roles || '', bio: bio || '' });

  const userResponse = { id: user._id.toString(), email: user.email, full_name: user.full_name, target_roles: user.target_roles, bio: user.bio };
  const token = generateToken(userResponse);

  logger.info('User registered', { email });
  res.status(201).json({ user: userResponse, token });
});

// Login
app.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

  const userResponse = {
    id: user._id.toString(), email: user.email, full_name: user.full_name,
    target_roles: user.target_roles, bio: user.bio, avatar_url: user.avatar_url
  };
  const token = generateToken(userResponse);

  logger.info('User logged in', { email });
  res.json({ user: userResponse, token });
});

// Get current user
app.get('/me', authenticateToken, async (req, res) => {
  const user = await User.findById(req.user.id).select('-password_hash');
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user._id.toString(), ...user.toObject(), _id: undefined });
});

// Update profile
app.put('/me', authenticateToken, async (req, res) => {
  const { full_name, bio, target_roles, avatar_url } = req.body;
  const updates = {};
  if (full_name !== undefined) updates.full_name = full_name;
  if (bio !== undefined) updates.bio = bio;
  if (target_roles !== undefined) updates.target_roles = target_roles;
  if (avatar_url !== undefined) updates.avatar_url = avatar_url;
  updates.updated_at = new Date();

  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password_hash');
  res.json({ id: user._id.toString(), ...user.toObject(), _id: undefined });
});

// Verify token endpoint (for gateway)
app.get('/verify', authenticateToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => logger.info(`Auth service listening on port ${PORT}`));
