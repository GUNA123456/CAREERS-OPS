const express = require('express');
const Joi = require('joi');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(authenticateToken);

const interviewSchema = Joi.object({
  application_id: Joi.string().uuid().required(),
  interview_type: Joi.string().valid('phone', 'technical', 'hr', 'final', 'other').required(),
  scheduled_date: Joi.date().required(),
  interviewer_name: Joi.string().max(255).allow('').optional(),
  interviewer_email: Joi.string().email().allow('').optional(),
  company: Joi.string().max(255).allow('').optional(),
  feedback: Joi.string().allow('').optional(),
  result: Joi.string().valid('passed', 'failed', 'pending', 'scheduled').default('scheduled'),
  notes: Joi.string().allow('').optional(),
  preparation_notes: Joi.string().allow('').optional(),
  rating: Joi.number().integer().min(1).max(5).allow(null).optional(),
});

// GET /api/interviews
router.get('/', async (req, res) => {
  const { application_id, upcoming } = req.query;

  let query = `SELECT i.*, a.company_name, a.position_title
    FROM interviews i
    JOIN applications a ON i.application_id = a.id
    WHERE a.user_id = $1`;
  const params = [req.user.id];

  if (application_id) {
    params.push(application_id);
    query += ` AND i.application_id = $${params.length}`;
  }

  if (upcoming === 'true') {
    query += ` AND i.scheduled_date >= NOW()`;
  }

  query += ' ORDER BY i.scheduled_date ASC';

  const result = await pool.query(query, params);
  res.json(result.rows);
});

// GET /api/interviews/:id
router.get('/:id', async (req, res) => {
  const result = await pool.query(
    `SELECT i.*, a.company_name, a.position_title
     FROM interviews i
     JOIN applications a ON i.application_id = a.id
     WHERE i.id = $1 AND a.user_id = $2`,
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Interview not found' });
  }

  res.json(result.rows[0]);
});

// POST /api/interviews
router.post('/', validate(interviewSchema), async (req, res) => {
  const { application_id, interview_type, scheduled_date, interviewer_name, interviewer_email, company, feedback, result: interviewResult, notes, preparation_notes, rating } = req.body;

  // Verify the application belongs to this user
  const appCheck = await pool.query('SELECT id FROM applications WHERE id = $1 AND user_id = $2', [application_id, req.user.id]);
  if (appCheck.rows.length === 0) {
    return res.status(404).json({ error: 'Application not found' });
  }

  const result = await pool.query(
    `INSERT INTO interviews (application_id, interview_type, scheduled_date, interviewer_name, interviewer_email, company, feedback, result, notes, preparation_notes, rating)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
    [application_id, interview_type, scheduled_date, interviewer_name || '', interviewer_email || '', company || '', feedback || '', interviewResult || 'scheduled', notes || '', preparation_notes || '', rating]
  );

  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
     VALUES ($1, 'interview_scheduled', 'interview', $2, $3)`,
    [req.user.id, result.rows[0].id, `${interview_type} interview scheduled for ${scheduled_date}`]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/interviews/:id
router.put('/:id', async (req, res) => {
  const { interview_type, scheduled_date, interviewer_name, interviewer_email, company, feedback, result: interviewResult, notes, preparation_notes, rating } = req.body;

  const result = await pool.query(
    `UPDATE interviews SET
     interview_type = COALESCE($1, interview_type), scheduled_date = COALESCE($2, scheduled_date),
     interviewer_name = COALESCE($3, interviewer_name), interviewer_email = COALESCE($4, interviewer_email),
     company = COALESCE($5, company), feedback = COALESCE($6, feedback),
     result = COALESCE($7, result), notes = COALESCE($8, notes),
     preparation_notes = COALESCE($9, preparation_notes), rating = COALESCE($10, rating),
     updated_at = CURRENT_TIMESTAMP
     WHERE id = $11 RETURNING *`,
    [interview_type, scheduled_date, interviewer_name, interviewer_email, company, feedback, interviewResult, notes, preparation_notes, rating, req.params.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Interview not found' });
  }

  res.json(result.rows[0]);
});

// DELETE /api/interviews/:id
router.delete('/:id', async (req, res) => {
  const result = await pool.query(
    `DELETE FROM interviews i USING applications a
     WHERE i.id = $1 AND i.application_id = a.id AND a.user_id = $2 RETURNING i.id`,
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Interview not found' });
  }

  res.json({ message: 'Interview deleted' });
});

module.exports = router;
