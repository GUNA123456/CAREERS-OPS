const express = require('express');
const Joi = require('joi');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(authenticateToken);

const skillSchema = Joi.object({
  skill_name: Joi.string().max(255).required(),
  proficiency_level: Joi.string().valid('beginner', 'intermediate', 'advanced', 'expert').required(),
  category: Joi.string().max(100).allow('').optional(),
  date_acquired: Joi.date().allow(null).optional(),
  mastery_percent: Joi.number().integer().min(0).max(100).default(0),
  notes: Joi.string().allow('').optional(),
});

// GET /api/skills
router.get('/', async (req, res) => {
  const { category } = req.query;

  let query = 'SELECT * FROM skills WHERE user_id = $1';
  const params = [req.user.id];

  if (category) {
    params.push(category);
    query += ` AND category = $${params.length}`;
  }

  query += ' ORDER BY category, skill_name';

  const result = await pool.query(query, params);
  res.json(result.rows);
});

// POST /api/skills
router.post('/', validate(skillSchema), async (req, res) => {
  const { skill_name, proficiency_level, category, date_acquired, mastery_percent, notes } = req.body;

  const result = await pool.query(
    `INSERT INTO skills (user_id, skill_name, proficiency_level, category, date_acquired, mastery_percent, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [req.user.id, skill_name, proficiency_level, category || '', date_acquired, mastery_percent || 0, notes || '']
  );

  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
     VALUES ($1, 'skill_added', 'skill', $2, $3)`,
    [req.user.id, result.rows[0].id, `Added skill: ${skill_name} (${proficiency_level})`]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/skills/:id
router.put('/:id', async (req, res) => {
  const { skill_name, proficiency_level, category, date_acquired, mastery_percent, notes } = req.body;

  const result = await pool.query(
    `UPDATE skills SET
     skill_name = COALESCE($1, skill_name), proficiency_level = COALESCE($2, proficiency_level),
     category = COALESCE($3, category), date_acquired = COALESCE($4, date_acquired),
     mastery_percent = COALESCE($5, mastery_percent), notes = COALESCE($6, notes)
     WHERE id = $7 AND user_id = $8 RETURNING *`,
    [skill_name, proficiency_level, category, date_acquired, mastery_percent, notes, req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Skill not found' });
  }

  res.json(result.rows[0]);
});

// DELETE /api/skills/:id
router.delete('/:id', async (req, res) => {
  const result = await pool.query(
    'DELETE FROM skills WHERE id = $1 AND user_id = $2 RETURNING id',
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Skill not found' });
  }

  res.json({ message: 'Skill deleted' });
});

module.exports = router;
