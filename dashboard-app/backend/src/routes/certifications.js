const express = require('express');
const Joi = require('joi');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(authenticateToken);

const certSchema = Joi.object({
  cert_name: Joi.string().max(255).required(),
  issuing_org: Joi.string().max(255).required(),
  issue_date: Joi.date().required(),
  expiry_date: Joi.date().allow(null).optional(),
  credential_id: Joi.string().max(255).allow('').optional(),
  credential_url: Joi.string().uri().allow('').optional(),
  is_active: Joi.boolean().default(true),
});

// GET /api/certifications
router.get('/', async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM certifications WHERE user_id = $1 ORDER BY issue_date DESC',
    [req.user.id]
  );
  res.json(result.rows);
});

// POST /api/certifications
router.post('/', validate(certSchema), async (req, res) => {
  const { cert_name, issuing_org, issue_date, expiry_date, credential_id, credential_url, is_active } = req.body;

  const result = await pool.query(
    `INSERT INTO certifications (user_id, cert_name, issuing_org, issue_date, expiry_date, credential_id, credential_url, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [req.user.id, cert_name, issuing_org, issue_date, expiry_date, credential_id || '', credential_url || '', is_active !== false]
  );

  await pool.query(
    `INSERT INTO activity_logs (user_id, activity_type, entity_type, entity_id, description)
     VALUES ($1, 'cert_added', 'certification', $2, $3)`,
    [req.user.id, result.rows[0].id, `Added certification: ${cert_name} from ${issuing_org}`]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/certifications/:id
router.put('/:id', async (req, res) => {
  const { cert_name, issuing_org, issue_date, expiry_date, credential_id, credential_url, is_active } = req.body;

  const result = await pool.query(
    `UPDATE certifications SET
     cert_name = COALESCE($1, cert_name), issuing_org = COALESCE($2, issuing_org),
     issue_date = COALESCE($3, issue_date), expiry_date = COALESCE($4, expiry_date),
     credential_id = COALESCE($5, credential_id), credential_url = COALESCE($6, credential_url),
     is_active = COALESCE($7, is_active)
     WHERE id = $8 AND user_id = $9 RETURNING *`,
    [cert_name, issuing_org, issue_date, expiry_date, credential_id, credential_url, is_active, req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Certification not found' });
  }

  res.json(result.rows[0]);
});

// DELETE /api/certifications/:id
router.delete('/:id', async (req, res) => {
  const result = await pool.query(
    'DELETE FROM certifications WHERE id = $1 AND user_id = $2 RETURNING id',
    [req.params.id, req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Certification not found' });
  }

  res.json({ message: 'Certification deleted' });
});

module.exports = router;
