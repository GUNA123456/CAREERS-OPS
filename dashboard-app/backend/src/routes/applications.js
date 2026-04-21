const express = require('express');
const Joi = require('joi');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(authenticateToken);

const applicationSchema = Joi.object({
  company_name: Joi.string().max(255).required(),
  position_title: Joi.string().max(255).required(),
  job_link: Joi.string().uri().allow('').optional(),
  applied_date: Joi.date().required(),
  status: Joi.string().valid('applied', 'phone_screen', 'technical', 'hr', 'offer', 'rejected', 'withdrawn').default('applied'),
  salary_min: Joi.number().positive().allow(null).optional(),
  salary_max: Joi.number().positive().allow(null).optional(),
  location: Joi.string().max(255).allow('').optional(),
  job_description: Joi.string().allow('').optional(),
  notes: Joi.string().allow('').optional(),
  tags: Joi.string().max(255).allow('').optional(),
});

// GET /api/applications
router.get('/', async (req, res) => {
  const { status, sort = 'applied_date', order = 'desc', limit = 50, offset = 0 } = req.query;

  const allowedSorts = ['applied_date', 'company_name', 'status', 'created_at'];
  const sortCol = allowedSorts.includes(sort) ? sort : 'applied_date';
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';

  let query = 'SELECT * FROM applications WHERE user_id = $1';
  const params = [req.user.id];

  if (status) {
    params.push(status);
    query += ` AND status = $${params.length}`;
  }

  query += ` ORDER BY ${sortCol} ${sortOrder} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(parseInt(limit), parseInt(offset));

  const result = await pool.query(query, params);

  const countResult = await pool.query(
    'SELECT COUNT(*) FROM applications WHERE user_id = $1' + (status ? ' AND status = $2' : ''),
    status ? [req.user.id, status] : [req.user.id]
  );

  res.json({ data: result.rows, total: parseInt(countResult.rows[0].count) });
});

// GET /api/applications/:id
router.get('/:id', async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM applications WHERE id = $1 AND user_id = $2',
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Application not found' });
  }

  res.json(result.rows[0]);
});

// POST /api/applications
router.post('/', validate(applicationSchema), async (req, res) => {
  const { company_name, position_title, job_link, applied_date, status, salary_min, salary_max, location, job_description, notes, tags } = req.body;

  const result = await pool.query(
    `INSERT INTO applications (user_id, company_name, position_title, job_link, applied_date, status, salary_min, salary_max, location, job_description, notes, tags)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING *`,
    [req.user.id, company_name, position_title, job_link || '', applied_date, status || 'applied', salary_min, salary_max, location || '', job_description || '', notes || '', tags || '']
  );

  // Log activity
  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
     VALUES ($1, 'application_created', 'application', $2, $3)`,
    [req.user.id, result.rows[0].id, `Applied to ${company_name} - ${position_title}`]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/applications/:id
router.put('/:id', async (req, res) => {
  const { company_name, position_title, job_link, applied_date, status, salary_min, salary_max, location, job_description, notes, tags } = req.body;

  const result = await pool.query(
    `UPDATE applications SET
     company_name = COALESCE($1, company_name), position_title = COALESCE($2, position_title),
     job_link = COALESCE($3, job_link), applied_date = COALESCE($4, applied_date),
     status = COALESCE($5, status), salary_min = COALESCE($6, salary_min),
     salary_max = COALESCE($7, salary_max), location = COALESCE($8, location),
     job_description = COALESCE($9, job_description), notes = COALESCE($10, notes),
     tags = COALESCE($11, tags), updated_at = CURRENT_TIMESTAMP
     WHERE id = $12 AND user_id = $13 RETURNING *`,
    [company_name, position_title, job_link, applied_date, status, salary_min, salary_max, location, job_description, notes, tags, req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Application not found' });
  }

  if (status) {
    await pool.query(
      `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
       VALUES ($1, 'status_changed', 'application', $2, $3)`,
      [req.user.id, req.params.id, `Status changed to ${status}`]
    );
  }

  res.json(result.rows[0]);
});

// DELETE /api/applications/:id
router.delete('/:id', async (req, res) => {
  const result = await pool.query(
    'DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING id',
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Application not found' });
  }

  res.json({ message: 'Application deleted' });
});

module.exports = router;
