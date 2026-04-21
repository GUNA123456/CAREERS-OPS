-- Career-Ops Dashboard Database Schema

-- Create Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  avatar_url VARCHAR(500),
  bio TEXT,
  target_roles VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Job Applications table
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(255) NOT NULL,
  position_title VARCHAR(255) NOT NULL,
  job_link VARCHAR(500),
  applied_date DATE NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'applied', -- applied, phone_screen, technical, hr, offer, rejected, withdrawn
  salary_min DECIMAL(10, 2),
  salary_max DECIMAL(10, 2),
  location VARCHAR(255),
  job_description TEXT,
  notes TEXT,
  tags VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Create Interviews table
CREATE TABLE IF NOT EXISTS interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  interview_type VARCHAR(50) NOT NULL, -- phone, technical, hr, final, other
  scheduled_date TIMESTAMP NOT NULL,
  interviewer_name VARCHAR(255),
  interviewer_email VARCHAR(255),
  company VARCHAR(255),
  feedback TEXT,
  result VARCHAR(50), -- passed, failed, pending, scheduled
  notes TEXT,
  preparation_notes TEXT,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Skills table
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_name VARCHAR(255) NOT NULL,
  proficiency_level VARCHAR(50) NOT NULL, -- beginner, intermediate, advanced, expert
  category VARCHAR(100), -- cloud, devops, containers, backend, frontend, etc.
  date_acquired DATE,
  mastery_percent INT DEFAULT 0 CHECK (mastery_percent >= 0 AND mastery_percent <= 100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Certifications table
CREATE TABLE IF NOT EXISTS certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cert_name VARCHAR(255) NOT NULL,
  issuing_org VARCHAR(255) NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE,
  credential_id VARCHAR(255),
  credential_url VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Networking table
CREATE TABLE IF NOT EXISTS networking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  contact_name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  role VARCHAR(255),
  email VARCHAR(255),
  linkedin_url VARCHAR(500),
  contact_date DATE NOT NULL,
  connection_method VARCHAR(100), -- linkedin, referral, conference, cold_email, twitter, etc.
  follow_up_date DATE,
  follow_up_completed BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Learning Goals table
CREATE TABLE IF NOT EXISTS learning_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  goal_title VARCHAR(255) NOT NULL,
  description TEXT,
  target_date DATE,
  status VARCHAR(50) DEFAULT 'active', -- active, completed, paused, abandoned
  progress_percent INT DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  category VARCHAR(100), -- certification, skill, project, course, etc.
  priority INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_name VARCHAR(255) NOT NULL,
  description TEXT,
  technologies VARCHAR(500),
  repo_link VARCHAR(500),
  live_link VARCHAR(500),
  start_date DATE,
  end_date DATE,
  status VARCHAR(50), -- planning, in_progress, completed, on_hold
  impact_summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Activity Log table
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_type VARCHAR(100), -- application_created, interview_scheduled, skill_added, etc.
  entity_type VARCHAR(100), -- application, interview, skill, certification, etc.
  entity_id VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Indices for better query performance
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_interviews_application_id ON interviews(application_id);
CREATE INDEX idx_skills_user_id ON skills(user_id);
CREATE INDEX idx_skills_category ON skills(category);
CREATE INDEX idx_certifications_user_id ON certifications(user_id);
CREATE INDEX idx_networking_user_id ON networking(user_id);
CREATE INDEX idx_learning_goals_user_id ON learning_goals(user_id);
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);

-- Add comments to tables
COMMENT ON TABLE users IS 'Core user profiles for the dashboard';
COMMENT ON TABLE applications IS 'Job applications tracking';
COMMENT ON TABLE interviews IS 'Interview scheduling and feedback';
COMMENT ON TABLE skills IS 'User technical skills and proficiencies';
COMMENT ON TABLE certifications IS 'Professional certifications';
COMMENT ON TABLE networking IS 'Networking contacts and follow-ups';
COMMENT ON TABLE learning_goals IS 'Career learning objectives';
COMMENT ON TABLE projects IS 'Portfolio projects';
COMMENT ON TABLE activity_logs IS 'User activity audit trail';
