const express = require('express');
const Joi = require('joi');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(authenticateToken);

const networkSchema = Joi.object({
  contact_name: Joi.string().max(255).required(),
  company: Joi.string().max(255).allow('').optional(),
  role: Joi.string().max(255).allow('').optional(),
  email: Joi.string().email().allow('').optional(),
  linkedin_url: Joi.string().uri().allow('').optional(),
  contact_date: Joi.date().required(),
  connection_method: Joi.string().valid('linkedin', 'referral', 'conference', 'cold_email', 'twitter', 'other').optional(),
  follow_up_date: Joi.date().allow(null).optional(),
  follow_up_completed: Joi.boolean().default(false),
  notes: Joi.string().allow('').optional(),
});

// GET /api/networking
router.get('/', async (req, res) => {
  const { pending_followup } = req.query;

  let query = 'SELECT * FROM networking WHERE user_id = $1';
  const params = [req.user.id];

  if (pending_followup === 'true') {
    query += ' AND follow_up_completed = false AND follow_up_date IS NOT NULL AND follow_up_date <= NOW()';
  }

  query += ' ORDER BY contact_date DESC';

  const result = await pool.query(query, params);
  res.json(result.rows);
});

// POST /api/networking
router.post('/', validate(networkSchema), async (req, res) => {
  const { contact_name, company, role, email, linkedin_url, contact_date, connection_method, follow_up_date, follow_up_completed, notes } = req.body;

  const result = await pool.query(
    `INSERT INTO networking (user_id, contact_name, company, role, email, linkedin_url, contact_date, connection_method, follow_up_date, follow_up_completed, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
    [req.user.id, contact_name, company || '', role || '', email || '', linkedin_url || '', contact_date, connection_method || 'other', follow_up_date, follow_up_completed || false, notes || '']
  );

  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
     VALUES ($1, 'contact_added', 'networking', $2, $3)`,
    [req.user.id, result.rows[0].id, `Added contact: ${contact_name} at ${company || 'N/A'}`]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/networking/:id
router.put('/:id', async (req, res) => {
  const { contact_name, company, role, email, linkedin_url, contact_date, connection_method, follow_up_date, follow_up_completed, notes } = req.body;

  const result = await pool.query(
    `UPDATE networking SET
     contact_name = COALESCE($1, contact_name), company = COALESCE($2, company),
     role = COALESCE($3, role), email = COALESCE($4, email),
     linkedin_url = COALESCE($5, linkedin_url), contact_date = COALESCE($6, contact_date),
     connection_method = COALESCE($7, connection_method), follow_up_date = COALESCE($8, follow_up_date),
     follow_up_completed = COALESCE($9, follow_up_completed), notes = COALESCE($10, notes),
     updated_at = CURRENT_TIMESTAMP
     WHERE id = $11 AND user_id = $12 RETURNING *`,
    [contact_name, company, role, email, linkedin_url, contact_date, connection_method, follow_up_date, follow_up_completed, notes, req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Contact not found' });
  }

  res.json(result.rows[0]);
});

// DELETE /api/networking/:id
router.delete('/:id', async (req, res) => {
  const result = await pool.query(
    'DELETE FROM networking WHERE id = $1 AND user_id = $2 RETURNING id',
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Contact not found' });
  }

  res.json({ message: 'Contact deleted' });
});

module.exports = router;
