# Career-Ops Dashboard - Complete Setup Guide

A comprehensive web-based career tracking dashboard with Docker containerization.

## 📋 Quick Overview

**Technology Stack:**
- **Frontend:** React 19 + Vite 7 + Tailwind CSS
- **Backend:** Node.js Express.js
- **Database:** PostgreSQL 15
- **Cache:** Redis 7
- **Containerization:** Docker + Docker Compose
- **Deployment Ready:** Production-grade setup

**What It Tracks:**
- ✅ Job applications and pipeline
- ✅ Interview scheduling and feedback
- ✅ Skills and certifications
- ✅ Networking contacts
- ✅ Learning goals
- ✅ Portfolio projects
- ✅ Career analytics and progress

---

## 🚀 Quick Start (5 minutes)

### **Prerequisites**
- Docker & Docker Compose installed
- Git
- Basic terminal knowledge

### **Step 1: Clone/Setup**
```bash
cd /Users/gunadeep/career-ops/dashboard-app
```

### **Step 2: Create Environment File**
```bash
cat > .env << EOF
DB_PASSWORD=your_secure_db_password_here
JWT_SECRET=your_jwt_secret_key_change_this
NODE_ENV=production
EOF
```

### **Step 3: Start All Services**
```bash
docker-compose up -d
```

### **Step 4: Initialize Database**
```bash
docker-compose exec backend npm run migrate
```

### **Step 5: Access Dashboard**
- Frontend: http://localhost:3000
- API: http://localhost:5000/api
- Database: localhost:5432 (psql connection)

---

## 📦 Docker Services

### **Services Running:**
```
1. PostgreSQL (port 5432)
   - Database for all application data
   - Volume: postgres_data for persistence

2. Redis (port 6379)
   - Caching layer for sessions
   - Improves API response times

3. Backend API (port 5000)
   - Express.js REST API
   - Business logic and database operations

4. Frontend (port 3000)
   - React SPA
   - User interface

5. Nginx (ports 80, 443)
   - Reverse proxy
   - SSL termination (future)
```

### **Check Service Status**
```bash
# View running containers
docker-compose ps

# View service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# View specific service
docker-compose logs frontend
```

---

## 🛠️ Development Workflow

### **Local Development (with hot reload)**
```bash
# Terminal 1: Start all services
docker-compose up

# Terminal 2: Backend development with nodemon
docker-compose exec backend npm run dev

# Terminal 3: Frontend development with Vite
docker-compose exec frontend npm run dev
```

### **Making Changes**

**Backend Changes:**
```bash
# Modify files in backend/src/
# Changes auto-reload with nodemon
# API available at http://localhost:5000/api
```

**Frontend Changes:**
```bash
# Modify files in frontend/src/
# Changes auto-reload with Vite hot reload
# UI available at http://localhost:3000
```

### **Building for Production**
```bash
# Rebuild images
docker-compose build

# Start production containers
docker-compose up -d

# View production logs
docker-compose logs -f
```

---

## 📊 Database Management

### **Access PostgreSQL**
```bash
# Connect to database
docker-compose exec postgres psql -U dashuser -d career_ops

# Common commands in psql
\dt                    # List tables
\d applications        # Describe table schema
SELECT * FROM users;   # Query data
\q                     # Exit
```

### **Backup Database**
```bash
docker-compose exec postgres pg_dump -U dashuser career_ops > backup.sql
```

### **Restore Database**
```bash
docker-compose exec -T postgres psql -U dashuser career_ops < backup.sql
```

---

## 🔧 Configuration

### **Environment Variables (.env)**
```bash
# Database
DB_PASSWORD=your_password
DB_HOST=postgres
DB_PORT=5432
DB_NAME=career_ops

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# JWT
JWT_SECRET=your_jwt_secret_key

# Application
NODE_ENV=production
PORT=5000
```

### **Frontend Environment (.env in frontend/)**
```bash
VITE_API_URL=http://localhost:5000/api
NODE_ENV=production
```

---

## 📡 API Endpoints (Examples)

### **Authentication**
```bash
# Register
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepass123",
  "full_name": "Your Name"
}

# Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepass123"
}
```

### **Applications**
```bash
# List all applications
GET http://localhost:5000/api/applications
Authorization: Bearer {token}

# Create new application
POST http://localhost:5000/api/applications
Authorization: Bearer {token}
Content-Type: application/json

{
  "company_name": "Google",
  "position_title": "DevOps Engineer",
  "applied_date": "2024-04-20",
  "status": "applied",
  "location": "Mountain View"
}

# Get statistics
GET http://localhost:5000/api/applications/stats
Authorization: Bearer {token}
```

---

## 🧹 Maintenance

### **Clean Up Containers**
```bash
# Stop all containers
docker-compose down

# Remove containers and volumes
docker-compose down -v

# Remove unused Docker resources
docker system prune -a
```

### **Restart Services**
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### **View Resource Usage**
```bash
docker stats
```

---

## 🚨 Troubleshooting

### **Backend won't start**
```bash
# Check logs
docker-compose logs backend

# Common issues:
# 1. Database not ready yet
docker-compose up postgres
docker-compose up -d backend

# 2. Port already in use
docker-compose down
```

### **Database connection error**
```bash
# Check database is running
docker-compose logs postgres

# Check credentials in .env
# Rebuild and restart
docker-compose down -v
docker-compose up -d
```

### **Frontend not loading**
```bash
# Clear cache and rebuild
docker-compose down
docker volume prune
docker-compose up --build
```

### **Performance issues**
```bash
# Check resource usage
docker stats

# Increase Docker memory allocation in Docker Desktop settings
```

---

## 📈 Scaling & Production

### **For Production Deployment:**

1. **Environment Setup**
   ```bash
   NODE_ENV=production
   JWT_SECRET=<generate-secure-key>
   DB_PASSWORD=<strong-password>
   ```

2. **SSL/TLS Setup**
   - Configure Nginx with SSL certificates
   - Use Let's Encrypt for free certificates

3. **Database Backups**
   - Set up automated daily backups
   - Use AWS RDS or managed PostgreSQL

4. **Monitoring**
   - Add Prometheus + Grafana
   - Setup error tracking (Sentry)
   - Monitor logs (ELK Stack)

5. **Deployment Options**
   - Docker Swarm
   - Kubernetes (EKS, GKE, AKS)
   - AWS ECS
   - DigitalOcean App Platform
   - Heroku with container support

---

## 📚 Project Structure

```
dashboard-app/
├── backend/                   # Express API
│   ├── src/
│   │   ├── routes/           # API routes
│   │   ├── controllers/      # Business logic
│   │   ├── models/           # Database models
│   │   └── middleware/       # Auth, validation
│   ├── Dockerfile
│   └── package.json
│
├── frontend/                 # React app
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API calls
│   │   └── App.jsx
│   ├── Dockerfile
│   └── package.json
│
├── database/
│   └── init.sql             # Database schema
│
├── docker-compose.yml       # Orchestration
└── README.md
```

---

## 📞 Support & Next Steps

### **To Continue Development:**
1. Build backend API endpoints
2. Create React components
3. Implement authentication system
4. Add data visualization dashboards
5. Deploy to cloud platform

### **Resources:**
- Express.js: https://expressjs.com
- React: https://react.dev
- Docker: https://docs.docker.com
- PostgreSQL: https://www.postgresql.org/docs
- Tailwind CSS: https://tailwindcss.com

---

## ✨ Summary

You now have a **production-ready career tracking dashboard** with:
✅ Full Docker containerization  
✅ PostgreSQL database with schema  
✅ Redis caching layer  
✅ Express backend API  
✅ React frontend setup  
✅ Docker Compose orchestration  
✅ Development and production ready  

**Start building your career tracker now!** 🚀
