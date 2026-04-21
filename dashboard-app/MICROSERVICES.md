# Career-Ops — Microservices Architecture

## Architecture

```
Frontend (React :3000)
          ↓
    API Gateway (Nginx :8080)
          ↓
┌────────┬──────────┬────────┬──────────┬────────┐
│  Auth  │   Apps   │ Skills │ Learning │ Stats  │
│ :4001  │  :4002   │ :4003  │  :4004   │ :4005  │
└───┬────┴────┬─────┴────┬───┴─────┬────┴────┬───┘
    ↓         ↓          ↓         ↓         ↓
 MongoDB   MongoDB   MongoDB   MongoDB    MongoDB
 :27017    :27018    :27019    :27020     :27021
```

## Services

| Service | Port | MongoDB | Collections |
|---------|------|---------|-------------|
| Auth | 4001 | auth-db (27017) | users |
| Applications | 4002 | applications-db (27018) | applications, interviews |
| Skills | 4003 | skills-db (27019) | skills, certifications |
| Learning | 4004 | learning-db (27020) | goals, projects, contacts |
| Stats | 4005 | stats-db (27021) | activities (+ aggregates via HTTP) |
| Gateway | 8080 | — | Nginx reverse proxy |

## Running the Stack

### First time — migrate existing Postgres data

```bash
# 1. Start all microservices (5 services + 5 MongoDBs + gateway + frontend)
docker-compose -f docker-compose.microservices.yml up --build -d

# 2. Install migration dependencies
cd scripts && npm install

# 3. Run migration (Postgres → MongoDB)
node migrate-pg-to-mongo.js
```

### Daily use

```bash
# Start everything
docker-compose -f docker-compose.microservices.yml up -d

# Stop everything
docker-compose -f docker-compose.microservices.yml down

# View logs for one service
docker logs -f auth-service
docker logs -f api-gateway

# Restart one service (e.g. after code change)
docker-compose -f docker-compose.microservices.yml restart auth
```

## Access Points

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8080/api
- **Individual services** (debugging):
  - Auth: http://localhost:4001/health
  - Applications: http://localhost:4002/health
  - Skills: http://localhost:4003/health
  - Learning: http://localhost:4004/health
  - Stats: http://localhost:4005/health

## Key Design Patterns Demonstrated

- **Database per Service** (11 containers, 5 independent MongoDB instances)
- **API Gateway** (Nginx routes + JWT header forwarding)
- **Stateless JWT Auth** (each service verifies independently)
- **Inter-Service HTTP Communication** (stats service aggregates via HTTP)
- **Shared Library** (JWT middleware, logger, validation)
- **Structured JSON Logging** (ready for ELK/Loki ingestion)
- **Health Checks** on every container
- **Independent scaling** (each service can scale horizontally without affecting others)

## Why MongoDB per Service?

- **Autonomy**: each service owns its data, can evolve schema independently
- **No cross-service JOINs**: forces explicit API contracts between services
- **Flexible schemas**: skills metadata, project tech stacks vary — document model fits
- **Horizontal scaling**: MongoDB sharding built-in
- **Resume-worthy**: polyglot persistence and service-per-database are hallmarks of professional microservices
