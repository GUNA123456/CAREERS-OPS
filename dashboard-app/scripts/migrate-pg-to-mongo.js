#!/usr/bin/env node
/**
 * Migration: PostgreSQL → MongoDB (per service)
 *
 * Reads all existing data from the monolith Postgres DB and writes it into
 * the appropriate MongoDB database for each microservice.
 *
 * Usage:
 *   node scripts/migrate-pg-to-mongo.js
 *
 * Prerequisites:
 *   - Postgres must be running with existing data (career-dashboard-db container)
 *   - All 5 MongoDB containers must be running (mongo-auth, mongo-apps, etc.)
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { Pool } = require('pg');
const mongoose = require('mongoose');

// PostgreSQL source
const pg = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'career_ops',
  user: 'dashuser',
  password: process.env.DB_PASSWORD || 'your_secure_database_password_here',
});

// MongoDB targets
const MONGO_HOSTS = {
  auth: 'mongodb://localhost:27017/auth-db',
  apps: 'mongodb://localhost:27018/applications-db',
  skills: 'mongodb://localhost:27019/skills-db',
  learning: 'mongodb://localhost:27020/learning-db',
  stats: 'mongodb://localhost:27021/stats-db',
};

// UUID → ObjectId map (since Mongo uses its own IDs)
const uuidToObjectId = new Map();

async function connectMongo(url) {
  const conn = await mongoose.createConnection(url).asPromise();
  return conn;
}

function uuid2oid(uuid) {
  if (!uuidToObjectId.has(uuid)) {
    uuidToObjectId.set(uuid, new mongoose.Types.ObjectId());
  }
  return uuidToObjectId.get(uuid);
}

async function migrate() {
  console.log('🚀 Starting migration: PostgreSQL → MongoDB\n');

  // ==================== USERS ====================
  console.log('📦 Migrating users...');
  const authDb = await connectMongo(MONGO_HOSTS.auth);
  const Users = authDb.collection('users');
  await Users.deleteMany({});

  const { rows: pgUsers } = await pg.query('SELECT * FROM users');
  for (const u of pgUsers) {
    const oid = uuid2oid(u.id);
    await Users.insertOne({
      _id: oid,
      email: u.email,
      password_hash: u.password_hash,
      full_name: u.full_name,
      avatar_url: u.avatar_url || '',
      bio: u.bio || '',
      target_roles: u.target_roles || '',
      created_at: u.created_at,
      updated_at: u.updated_at,
    });
  }
  console.log(`  ✅ ${pgUsers.length} users migrated`);

  // ==================== APPLICATIONS + INTERVIEWS ====================
  console.log('📦 Migrating applications + interviews...');
  const appsDb = await connectMongo(MONGO_HOSTS.apps);
  const Applications = appsDb.collection('applications');
  const Interviews = appsDb.collection('interviews');
  await Applications.deleteMany({});
  await Interviews.deleteMany({});

  const { rows: pgApps } = await pg.query('SELECT * FROM applications');
  for (const a of pgApps) {
    const oid = uuid2oid(a.id);
    await Applications.insertOne({
      _id: oid,
      user_id: uuid2oid(a.user_id).toString(),
      company_name: a.company_name,
      position_title: a.position_title,
      job_link: a.job_link || '',
      applied_date: a.applied_date,
      status: a.status,
      salary_min: a.salary_min ? Number(a.salary_min) : null,
      salary_max: a.salary_max ? Number(a.salary_max) : null,
      location: a.location || '',
      job_description: a.job_description || '',
      notes: a.notes || '',
      tags: a.tags || '',
      created_at: a.created_at,
      updated_at: a.updated_at,
    });
  }
  console.log(`  ✅ ${pgApps.length} applications migrated`);

  const { rows: pgInt } = await pg.query('SELECT i.*, a.user_id FROM interviews i JOIN applications a ON i.application_id = a.id');
  for (const i of pgInt) {
    await Interviews.insertOne({
      _id: uuid2oid(i.id),
      application_id: uuid2oid(i.application_id),
      user_id: uuid2oid(i.user_id).toString(),
      interview_type: i.interview_type,
      scheduled_date: i.scheduled_date,
      interviewer_name: i.interviewer_name || '',
      interviewer_email: i.interviewer_email || '',
      company: i.company || '',
      feedback: i.feedback || '',
      result: i.result || 'scheduled',
      notes: i.notes || '',
      preparation_notes: i.preparation_notes || '',
      rating: i.rating,
      created_at: i.created_at,
    });
  }
  console.log(`  ✅ ${pgInt.length} interviews migrated`);

  // ==================== SKILLS + CERTIFICATIONS ====================
  console.log('📦 Migrating skills + certifications...');
  const skillsDb = await connectMongo(MONGO_HOSTS.skills);
  const Skills = skillsDb.collection('skills');
  const Certs = skillsDb.collection('certifications');
  await Skills.deleteMany({});
  await Certs.deleteMany({});

  const { rows: pgSkills } = await pg.query('SELECT * FROM skills');
  for (const s of pgSkills) {
    await Skills.insertOne({
      _id: uuid2oid(s.id),
      user_id: uuid2oid(s.user_id).toString(),
      skill_name: s.skill_name,
      proficiency_level: s.proficiency_level,
      category: s.category || '',
      date_acquired: s.date_acquired,
      mastery_percent: s.mastery_percent,
      notes: s.notes || '',
      created_at: s.created_at,
    });
  }
  console.log(`  ✅ ${pgSkills.length} skills migrated`);

  const { rows: pgCerts } = await pg.query('SELECT * FROM certifications');
  for (const c of pgCerts) {
    await Certs.insertOne({
      _id: uuid2oid(c.id),
      user_id: uuid2oid(c.user_id).toString(),
      cert_name: c.cert_name,
      issuing_org: c.issuing_org,
      issue_date: c.issue_date,
      expiry_date: c.expiry_date,
      credential_id: c.credential_id || '',
      credential_url: c.credential_url || '',
      is_active: c.is_active,
      created_at: c.created_at,
    });
  }
  console.log(`  ✅ ${pgCerts.length} certifications migrated`);

  // ==================== LEARNING GOALS + PROJECTS + NETWORKING ====================
  console.log('📦 Migrating goals + projects + networking...');
  const learnDb = await connectMongo(MONGO_HOSTS.learning);
  const Goals = learnDb.collection('goals');
  const Projects = learnDb.collection('projects');
  const Contacts = learnDb.collection('contacts');
  await Goals.deleteMany({});
  await Projects.deleteMany({});
  await Contacts.deleteMany({});

  const { rows: pgGoals } = await pg.query('SELECT * FROM learning_goals');
  for (const g of pgGoals) {
    await Goals.insertOne({
      _id: uuid2oid(g.id),
      user_id: uuid2oid(g.user_id).toString(),
      goal_title: g.goal_title,
      description: g.description || '',
      target_date: g.target_date,
      status: g.status,
      progress_percent: g.progress_percent,
      category: g.category || '',
      priority: g.priority,
      created_at: g.created_at,
      updated_at: g.updated_at,
    });
  }
  console.log(`  ✅ ${pgGoals.length} learning goals migrated`);

  const { rows: pgProjects } = await pg.query('SELECT * FROM projects');
  for (const p of pgProjects) {
    await Projects.insertOne({
      _id: uuid2oid(p.id),
      user_id: uuid2oid(p.user_id).toString(),
      project_name: p.project_name,
      description: p.description || '',
      technologies: p.technologies || '',
      repo_link: p.repo_link || '',
      live_link: p.live_link || '',
      start_date: p.start_date,
      end_date: p.end_date,
      status: p.status,
      impact_summary: p.impact_summary || '',
      created_at: p.created_at,
    });
  }
  console.log(`  ✅ ${pgProjects.length} projects migrated`);

  const { rows: pgContacts } = await pg.query('SELECT * FROM networking');
  for (const c of pgContacts) {
    await Contacts.insertOne({
      _id: uuid2oid(c.id),
      user_id: uuid2oid(c.user_id).toString(),
      contact_name: c.contact_name,
      company: c.company || '',
      role: c.role || '',
      email: c.email || '',
      linkedin_url: c.linkedin_url || '',
      contact_date: c.contact_date,
      connection_method: c.connection_method,
      follow_up_date: c.follow_up_date,
      follow_up_completed: c.follow_up_completed,
      notes: c.notes || '',
      created_at: c.created_at,
    });
  }
  console.log(`  ✅ ${pgContacts.length} networking contacts migrated`);

  // ==================== ACTIVITY LOGS ====================
  console.log('📦 Migrating activity logs...');
  const statsDb = await connectMongo(MONGO_HOSTS.stats);
  const Activities = statsDb.collection('activities');
  await Activities.deleteMany({});

  const { rows: pgAct } = await pg.query('SELECT * FROM activity_logs');
  for (const a of pgAct) {
    await Activities.insertOne({
      _id: uuid2oid(a.id),
      user_id: uuid2oid(a.user_id).toString(),
      activity_type: a.activity_type || '',
      entity_type: a.entity_type || '',
      entity_id: a.entity_id || '',
      description: a.description || '',
      created_at: a.created_at,
    });
  }
  console.log(`  ✅ ${pgAct.length} activity logs migrated`);

  // ==================== DONE ====================
  console.log('\n🎉 Migration complete!\n');
  console.log('Summary:');
  console.log(`  Users:          ${pgUsers.length}`);
  console.log(`  Applications:   ${pgApps.length}`);
  console.log(`  Interviews:     ${pgInt.length}`);
  console.log(`  Skills:         ${pgSkills.length}`);
  console.log(`  Certifications: ${pgCerts.length}`);
  console.log(`  Goals:          ${pgGoals.length}`);
  console.log(`  Projects:       ${pgProjects.length}`);
  console.log(`  Contacts:       ${pgContacts.length}`);
  console.log(`  Activity Logs:  ${pgAct.length}`);

  await pg.end();
  await mongoose.disconnect();
  process.exit(0);
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
