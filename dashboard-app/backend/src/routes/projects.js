const express = require('express');
const Joi = require('joi');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(authenticateToken);

const projectSchema = Joi.object({
  project_name: Joi.string().max(255).required(),
  description: Joi.string().allow('').optional(),
  technologies: Joi.string().max(500).allow('').optional(),
  repo_link: Joi.string().uri().allow('').optional(),
  live_link: Joi.string().uri().allow('').optional(),
  start_date: Joi.date().allow(null).optional(),
  end_date: Joi.date().allow(null).optional(),
  status: Joi.string().valid('planning', 'in_progress', 'completed', 'on_hold').default('planning'),
  impact_summary: Joi.string().allow('').optional(),
});

// GET /api/projects
router.get('/', async (req, res) => {
  const { status } = req.query;

  let query = 'SELECT * FROM projects WHERE user_id = $1';
  const params = [req.user.id];

  if (status) {
    params.push(status);
    query += ` AND status = $${params.length}`;
  }

  query += ' ORDER BY start_date DESC NULLS LAST';

  const result = await pool.query(query, params);
  res.json(result.rows);
});

// POST /api/projects
router.post('/', validate(projectSchema), async (req, res) => {
  const { project_name, description, technologies, repo_link, live_link, start_date, end_date, status, impact_summary } = req.body;

  const result = await pool.query(
    `INSERT INTO projects (user_id, project_name, description, technologies, repo_link, live_link, start_date, end_date, status, impact_summary)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [req.user.id, project_name, description || '', technologies || '', repo_link || '', live_link || '', start_date, end_date, status || 'planning', impact_summary || '']
  );

  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
     VALUES ($1, 'project_created', 'project', $2, $3)`,
    [req.user.id, result.rows[0].id, `New project: ${project_name}`]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/projects/:id
router.put('/:id', async (req, res) => {
  const { project_name, description, technologies, repo_link, live_link, start_date, end_date, status, impact_summary } = req.body;

  const result = await pool.query(
    `UPDATE projects SET
     project_name = COALESCE($1, project_name), description = COALESCE($2, description),
     technologies = COALESCE($3, technologies), repo_link = COALESCE($4, repo_link),
     live_link = COALESCE($5, live_link), start_date = COALESCE($6, start_date),
     end_date = COALESCE($7, end_date), status = COALESCE($8, status),
     impact_summary = COALESCE($9, impact_summary)
     WHERE id = $10 AND user_id = $11 RETURNING *`,
    [project_name, description, technologies, repo_link, live_link, start_date, end_date, status, impact_summary, req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Project not found' });
  }

  res.json(result.rows[0]);
});

// DELETE /api/projects/:id
router.delete('/:id', async (req, res) => {
  const result = await pool.query(
    'DELETE FROM projects WHERE id = $1 AND user_id = $2 RETURNING id',
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Project not found' });
  }

  res.json({ message: 'Project deleted' });
});

module.exports = router;
