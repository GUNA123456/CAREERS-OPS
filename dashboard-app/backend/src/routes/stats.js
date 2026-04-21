const express = require('express');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// GET /api/stats/overview — main dashboard numbers
router.get('/overview', async (req, res) => {
  const userId = req.user.id;

  const [apps, interviews, skills, goals, projects, certs, contacts] = await Promise.all([
    pool.query(`SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'applied') as applied,
      COUNT(*) FILTER (WHERE status = 'phone_screen') as phone_screen,
      COUNT(*) FILTER (WHERE status = 'technical') as technical,
      COUNT(*) FILTER (WHERE status = 'hr') as hr,
      COUNT(*) FILTER (WHERE status = 'offer') as offers,
      COUNT(*) FILTER (WHERE status = 'rejected') as rejected,
      COUNT(*) FILTER (WHERE status = 'withdrawn') as withdrawn
      FROM applications WHERE user_id = $1`, [userId]),
    pool.query(`SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE scheduled_date >= NOW()) as upcoming,
      COUNT(*) FILTER (WHERE result = 'passed') as passed,
      COUNT(*) FILTER (WHERE result = 'failed') as failed
      FROM interviews i JOIN applications a ON i.application_id = a.id WHERE a.user_id = $1`, [userId]),
    pool.query(`SELECT
      COUNT(*) as total,
      AVG(mastery_percent) as avg_mastery
      FROM skills WHERE user_id = $1`, [userId]),
    pool.query(`SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'active') as active,
      COUNT(*) FILTER (WHERE status = 'completed') as completed,
      AVG(progress_percent) as avg_progress
      FROM learning_goals WHERE user_id = $1`, [userId]),
    pool.query(`SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress,
      COUNT(*) FILTER (WHERE status = 'completed') as completed
      FROM projects WHERE user_id = $1`, [userId]),
    pool.query(`SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE is_active = true) as active,
      COUNT(*) FILTER (WHERE expiry_date < NOW() AND is_active = true) as expiring_soon
      FROM certifications WHERE user_id = $1`, [userId]),
    pool.query(`SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE follow_up_completed = false AND follow_up_date <= NOW()) as pending_followups
      FROM networking WHERE user_id = $1`, [userId]),
  ]);

  res.json({
    applications: apps.rows[0],
    interviews: interviews.rows[0],
    skills: skills.rows[0],
    learning_goals: goals.rows[0],
    projects: projects.rows[0],
    certifications: certs.rows[0],
    networking: contacts.rows[0],
  });
});

// GET /api/stats/funnel — application conversion funnel
router.get('/funnel', async (req, res) => {
  const result = await pool.query(
    `SELECT status, COUNT(*) as count
     FROM applications WHERE user_id = $1
     GROUP BY status ORDER BY count DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

// GET /api/stats/weekly — applications per week (last 12 weeks)
router.get('/weekly', async (req, res) => {
  const result = await pool.query(
    `SELECT
      date_trunc('week', applied_date) as week,
      COUNT(*) as count
     FROM applications WHERE user_id = $1 AND applied_date >= NOW() - INTERVAL '12 weeks'
     GROUP BY week ORDER BY week ASC`,
    [req.user.id]
  );
  res.json(result.rows);
});

// GET /api/stats/skills-breakdown — skills by category
router.get('/skills-breakdown', async (req, res) => {
  const result = await pool.query(
    `SELECT category, COUNT(*) as count, AVG(mastery_percent) as avg_mastery
     FROM skills WHERE user_id = $1 AND category != ''
     GROUP BY category ORDER BY count DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

module.exports = router;
