#!/usr/bin/env node
/**
 * CLI Seed Script — push data into the dashboard DB from the command line.
 *
 * Usage:
 *   node src/scripts/seed.js skill "Terraform" advanced "Infrastructure as Code" 85
 *   node src/scripts/seed.js project "My Project" "Description" "React,Node" in_progress
 *   node src/scripts/seed.js goal "Learn Go" "Learn Go for cloud tooling" 2026-08-01 20 skill 3
 *   node src/scripts/seed.js cert "CKA" "CNCF" 2026-05-01
 *   node src/scripts/seed.js contact "John Doe" "Google" "SRE Lead" linkedin
 *   node src/scripts/seed.js app "Google" "DevOps Engineer" applied "https://..."
 *   node src/scripts/seed.js progress                    — show overall progress
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });
const pool = require('../config/db');

const EMAIL = 'gunadeep240@gmail.com';

async function getUserId() {
  const { rows } = await pool.query('SELECT id FROM users WHERE email = $1', [EMAIL]);
  if (rows.length === 0) throw new Error('User not found. Register first.');
  return rows[0].id;
}

async function addSkill(userId, args) {
  const [skill_name, level = 'intermediate', category = '', mastery = '50'] = args;
  if (!skill_name) { console.log('Usage: seed.js skill "Name" [level] [category] [mastery%]'); return; }
  await pool.query(
    `INSERT INTO skills (user_id, skill_name, proficiency_level, category, mastery_percent)
     VALUES ($1, $2, $3, $4, $5)`,
    [userId, skill_name, level, category, parseInt(mastery)]
  );
  console.log(`✅ Skill added: ${skill_name} (${level}, ${mastery}%)`);
}

async function addProject(userId, args) {
  const [name, desc = '', tech = '', status = 'in_progress', impact = ''] = args;
  if (!name) { console.log('Usage: seed.js project "Name" [desc] [tech] [status] [impact]'); return; }
  await pool.query(
    `INSERT INTO projects (user_id, project_name, description, technologies, status, impact_summary, start_date)
     VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)`,
    [userId, name, desc, tech, status, impact]
  );
  console.log(`✅ Project added: ${name} (${status})`);
}

async function addGoal(userId, args) {
  const [title, desc = '', target = null, progress = '0', category = '', priority = '2'] = args;
  if (!title) { console.log('Usage: seed.js goal "Title" [desc] [target_date] [progress%] [category] [priority]'); return; }
  await pool.query(
    `INSERT INTO learning_goals (user_id, goal_title, description, target_date, status, progress_percent, category, priority)
     VALUES ($1, $2, $3, $4, 'active', $5, $6, $7)`,
    [userId, title, desc, target || null, parseInt(progress), category, parseInt(priority)]
  );
  console.log(`✅ Goal added: ${title} (${progress}%)`);
}

async function addCert(userId, args) {
  const [name, org, date] = args;
  if (!name || !org) { console.log('Usage: seed.js cert "Name" "Org" [date]'); return; }
  await pool.query(
    `INSERT INTO certifications (user_id, cert_name, issuing_org, issue_date, is_active)
     VALUES ($1, $2, $3, $4, true)`,
    [userId, name, org, date || new Date().toISOString().split('T')[0]]
  );
  console.log(`✅ Cert added: ${name} from ${org}`);
}

async function addContact(userId, args) {
  const [name, company = '', role = '', method = 'linkedin'] = args;
  if (!name) { console.log('Usage: seed.js contact "Name" [company] [role] [method]'); return; }
  await pool.query(
    `INSERT INTO networking (user_id, contact_name, company, role, connection_method, contact_date)
     VALUES ($1, $2, $3, $4, $5, CURRENT_DATE)`,
    [userId, name, company, role, method]
  );
  console.log(`✅ Contact added: ${name} at ${company}`);
}

async function addApplication(userId, args) {
  const [company, position, status = 'applied', link = ''] = args;
  if (!company || !position) { console.log('Usage: seed.js app "Company" "Position" [status] [link]'); return; }
  await pool.query(
    `INSERT INTO applications (user_id, company_name, position_title, status, job_link, applied_date)
     VALUES ($1, $2, $3, $4, $5, CURRENT_DATE)`,
    [userId, company, position, status, link]
  );
  console.log(`✅ Application added: ${company} — ${position} (${status})`);
}

async function showProgress(userId) {
  const [skills, certs, goals, projects, apps] = await Promise.all([
    pool.query('SELECT COUNT(*) as total, AVG(mastery_percent) as avg FROM skills WHERE user_id = $1', [userId]),
    pool.query('SELECT COUNT(*) as total FROM certifications WHERE user_id = $1 AND is_active = true', [userId]),
    pool.query(`SELECT COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'completed') as done,
      AVG(progress_percent) as avg FROM learning_goals WHERE user_id = $1`, [userId]),
    pool.query(`SELECT COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'completed') as done,
      COUNT(*) FILTER (WHERE status = 'in_progress') as wip FROM projects WHERE user_id = $1`, [userId]),
    pool.query(`SELECT COUNT(*) as total,
      COUNT(*) FILTER (WHERE status = 'offer') as offers,
      COUNT(*) FILTER (WHERE status = 'rejected') as rejected FROM applications WHERE user_id = $1`, [userId]),
  ]);

  const s = skills.rows[0], c = certs.rows[0], g = goals.rows[0], p = projects.rows[0], a = apps.rows[0];

  console.log('\n📊 CAREER PROGRESS OVERVIEW');
  console.log('═══════════════════════════════════════');
  console.log(`⚡ Skills:         ${s.total} tracked, ${Math.round(s.avg || 0)}% avg mastery`);
  console.log(`🏆 Certifications: ${c.total} active`);
  console.log(`📚 Learning Goals: ${g.done}/${g.total} completed, ${Math.round(g.avg || 0)}% avg progress`);
  console.log(`🚀 Projects:       ${p.done} done, ${p.wip} in progress, ${p.total} total`);
  console.log(`📋 Applications:   ${a.total} sent, ${a.offers} offers, ${a.rejected} rejected`);
  console.log('═══════════════════════════════════════\n');
}

async function main() {
  const [,, command, ...args] = process.argv;
  const userId = await getUserId();

  switch (command) {
    case 'skill':   await addSkill(userId, args); break;
    case 'project': await addProject(userId, args); break;
    case 'goal':    await addGoal(userId, args); break;
    case 'cert':    await addCert(userId, args); break;
    case 'contact': await addContact(userId, args); break;
    case 'app':     await addApplication(userId, args); break;
    case 'progress': await showProgress(userId); break;
    default:
      console.log('Career-Ops Dashboard Seed CLI');
      console.log('Commands: skill, project, goal, cert, contact, app, progress');
      console.log('Example: node src/scripts/seed.js skill "Go" advanced "Backend" 40');
  }
  process.exit(0);
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
