const express = require('express');
const Joi = require('joi');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(authenticateToken);

const goalSchema = Joi.object({
  goal_title: Joi.string().max(255).required(),
  description: Joi.string().allow('').optional(),
  target_date: Joi.date().allow(null).optional(),
  status: Joi.string().valid('active', 'completed', 'paused', 'abandoned').default('active'),
  progress_percent: Joi.number().integer().min(0).max(100).default(0),
  category: Joi.string().max(100).allow('').optional(),
  priority: Joi.number().integer().min(0).max(5).default(0),
});

// GET /api/learning-goals
router.get('/', async (req, res) => {
  const { status, category } = req.query;

  let query = 'SELECT * FROM learning_goals WHERE user_id = $1';
  const params = [req.user.id];

  if (status) {
    params.push(status);
    query += ` AND status = $${params.length}`;
  }
  if (category) {
    params.push(category);
    query += ` AND category = $${params.length}`;
  }

  query += ' ORDER BY priority DESC, target_date ASC NULLS LAST';

  const result = await pool.query(query, params);
  res.json(result.rows);
});

// POST /api/learning-goals
router.post('/', validate(goalSchema), async (req, res) => {
  const { goal_title, description, target_date, status, progress_percent, category, priority } = req.body;

  const result = await pool.query(
    `INSERT INTO learning_goals (user_id, goal_title, description, target_date, status, progress_percent, category, priority)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [req.user.id, goal_title, description || '', target_date, status || 'active', progress_percent || 0, category || '', priority || 0]
  );

  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
     VALUES ($1, 'goal_created', 'learning_goal', $2, $3)`,
    [req.user.id, result.rows[0].id, `New goal: ${goal_title}`]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/learning-goals/:id
router.put('/:id', async (req, res) => {
  const { goal_title, description, target_date, status, progress_percent, category, priority } = req.body;

  const result = await pool.query(
    `UPDATE learning_goals SET
     goal_title = COALESCE($1, goal_title), description = COALESCE($2, description),
     target_date = COALESCE($3, target_date), status = COALESCE($4, status),
     progress_percent = COALESCE($5, progress_percent), category = COALESCE($6, category),
     priority = COALESCE($7, priority), updated_at = CURRENT_TIMESTAMP
     WHERE id = $8 AND user_id = $9 RETURNING *`,
    [goal_title, description, target_date, status, progress_percent, category, priority, req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Goal not found' });
  }

  if (status === 'completed') {
    await pool.query(
      `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
       VALUES ($1, 'goal_completed', 'learning_goal', $2, $3)`,
      [req.user.id, req.params.id, `Completed goal: ${result.rows[0].goal_title}`]
    );
  }

  res.json(result.rows[0]);
});

// DELETE /api/learning-goals/:id
router.delete('/:id', async (req, res) => {
  const result = await pool.query(
    'DELETE FROM learning_goals WHERE id = $1 AND user_id = $2 RETURNING id',
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Goal not found' });
  }

  res.json({ message: 'Goal deleted' });
});

module.exports = router;
