const express = require('express');
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

const CAREER_OPS_ROOT = path.resolve(__dirname, '../../../../');

// GET /api/sync/career-ops — read career-ops data files and return summary
router.get('/career-ops', async (req, res) => {
  const result = { applications: [], reports: [], pipeline: [], stats: {} };

  // Read applications.md
  try {
    const appPath = path.join(CAREER_OPS_ROOT, 'data/applications.md');
    if (fs.existsSync(appPath)) {
      const content = fs.readFileSync(appPath, 'utf8');
      const lines = content.split('\n').filter(l => l.startsWith('|') && !l.includes('---') && !l.includes('Date'));
      result.applications = lines.map(line => {
        const cols = line.split('|').map(c => c.trim()).filter(Boolean);
        if (cols.length >= 7) {
          return {
            num: cols[0], date: cols[1], company: cols[2], role: cols[3],
            score: cols[4], status: cols[5], pdf: cols[6],
            report: cols[7] || '', notes: cols[8] || ''
          };
        }
        return null;
      }).filter(Boolean);
    }
  } catch (e) { /* no applications.md yet */ }

  // Read reports directory
  try {
    const reportsDir = path.join(CAREER_OPS_ROOT, 'reports');
    if (fs.existsSync(reportsDir)) {
      const files = fs.readdirSync(reportsDir).filter(f => f.endsWith('.md')).sort().reverse();
      result.reports = files.slice(0, 20).map(f => {
        const content = fs.readFileSync(path.join(reportsDir, f), 'utf8');
        const lines = content.split('\n').slice(0, 15);
        const scoreMatch = content.match(/\*\*Score:\*\*\s*([\d.]+)/);
        const urlMatch = content.match(/\*\*URL:\*\*\s*(.*)/);
        const legitMatch = content.match(/\*\*Legitimacy:\*\*\s*(.*)/);
        return {
          filename: f,
          score: scoreMatch ? scoreMatch[1] : null,
          url: urlMatch ? urlMatch[1].trim() : null,
          legitimacy: legitMatch ? legitMatch[1].trim() : null,
          preview: lines.join('\n')
        };
      });
    }
  } catch (e) { /* no reports yet */ }

  // Read pipeline.md
  try {
    const pipePath = path.join(CAREER_OPS_ROOT, 'data/pipeline.md');
    if (fs.existsSync(pipePath)) {
      const content = fs.readFileSync(pipePath, 'utf8');
      const urls = content.match(/https?:\/\/[^\s)]+/g) || [];
      result.pipeline = urls;
    }
  } catch (e) { /* no pipeline yet */ }

  // Compute stats
  result.stats = {
    total_applications: result.applications.length,
    total_reports: result.reports.length,
    pipeline_pending: result.pipeline.length,
    avg_score: result.applications.length > 0
      ? (result.applications.reduce((sum, a) => sum + (parseFloat(a.score) || 0), 0) / result.applications.length).toFixed(1)
      : 0,
    statuses: result.applications.reduce((acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    }, {}),
  };

  res.json(result);
});

// POST /api/sync/import — import career-ops applications into the dashboard DB
router.post('/import', async (req, res) => {
  const userId = req.user.id;
  let imported = 0;
  let skipped = 0;

  try {
    const appPath = path.join(CAREER_OPS_ROOT, 'data/applications.md');
    if (!fs.existsSync(appPath)) {
      return res.json({ message: 'No applications.md found', imported: 0 });
    }

    const content = fs.readFileSync(appPath, 'utf8');
    const lines = content.split('\n').filter(l => l.startsWith('|') && !l.includes('---') && !l.includes('Date'));

    for (const line of lines) {
      const cols = line.split('|').map(c => c.trim()).filter(Boolean);
      if (cols.length < 6) continue;

      const company = cols[2];
      const role = cols[3];

      // Check if already exists
      const existing = await pool.query(
        'SELECT id FROM applications WHERE user_id = $1 AND company_name = $2 AND position_title = $3',
        [userId, company, role]
      );

      if (existing.rows.length > 0) {
        skipped++;
        continue;
      }

      const statusMap = {
        'Evaluated': 'applied', 'Applied': 'applied', 'Responded': 'phone_screen',
        'Interview': 'technical', 'Offer': 'offer', 'Rejected': 'rejected',
        'Discarded': 'withdrawn', 'SKIP': 'withdrawn'
      };

      await pool.query(
        `INSERT INTO applications (user_id, company_name, position_title, status, applied_date, notes)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [userId, company, role, statusMap[cols[5]] || 'applied', cols[1] || new Date().toISOString().split('T')[0], cols[8] || '']
      );
      imported++;
    }
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }

  res.json({ message: `Imported ${imported} applications, skipped ${skipped} duplicates` });
});

module.exports = router;
