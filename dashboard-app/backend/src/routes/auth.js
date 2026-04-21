const express = require('express');
const bcrypt = require('bcrypt');
const Joi = require('joi');
const pool = require('../config/db');
const { authenticateToken, generateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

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

// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req, res) => {
  const { email, password, full_name, target_roles, bio } = req.body;

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const password_hash = await bcrypt.hash(password, 12);
  const result = await pool.query(
    `INSERT INTO users (email, password_hash, full_name, target_roles, bio)
     VALUES ($1, $2, $3, $4, $5) RETURNING id, email, full_name, target_roles, bio, created_at`,
    [email, password_hash, full_name, target_roles || '', bio || '']
  );

  const user = result.rows[0];
  const token = generateToken(user);

  res.status(201).json({ user, token });
});

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  if (result.rows.length === 0) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = generateToken(user);
  const { password_hash, ...safeUser } = user;

  res.json({ user: safeUser, token });
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  const result = await pool.query(
    'SELECT id, email, full_name, avatar_url, bio, target_roles, created_at, updated_at FROM users WHERE id = $1',
    [req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(result.rows[0]);
});

// PUT /api/auth/me
router.put('/me', authenticateToken, async (req, res) => {
  const { full_name, bio, target_roles, avatar_url } = req.body;

  const result = await pool.query(
    `UPDATE users SET full_name = COALESCE($1, full_name), bio = COALESCE($2, bio),
     target_roles = COALESCE($3, target_roles), avatar_url = COALESCE($4, avatar_url),
     updated_at = CURRENT_TIMESTAMP
     WHERE id = $5
     RETURNING id, email, full_name, avatar_url, bio, target_roles, updated_at`,
    [full_name, bio, target_roles, avatar_url, req.user.id]
  );

  res.json(result.rows[0]);
});

module.exports = router;
