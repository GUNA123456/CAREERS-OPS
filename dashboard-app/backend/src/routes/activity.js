const express = require('express');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// GET /api/activity — recent activity feed
router.get('/', async (req, res) => {
  const { limit = 20, offset = 0 } = req.query;

  const result = await pool.query(
    `SELECT * FROM activity_logs
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [req.user.id, parseInt(limit), parseInt(offset)]
  );

  const countResult = await pool.query(
    'SELECT COUNT(*) FROM activity_logs WHERE user_id = $1',
    [req.user.id]
  );

  res.json({ data: result.rows, total: parseInt(countResult.rows[0].count) });
});

// GET /api/activity/streak — daily activity streak
router.get('/streak', async (req, res) => {
  const result = await pool.query(
    `SELECT DATE(created_at) as day, COUNT(*) as actions
     FROM activity_logs
     WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '30 days'
     GROUP BY day ORDER BY day DESC`,
    [req.user.id]
  );

  // Calculate streak
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const row of result.rows) {
    const day = new Date(row.day);
    day.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - day) / (1000 * 60 * 60 * 24));

    if (diffDays === streak) {
      streak++;
    } else {
      break;
    }
  }

  res.json({ streak, daily_activity: result.rows });
});

module.exports = router;
