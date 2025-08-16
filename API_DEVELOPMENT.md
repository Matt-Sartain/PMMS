# API Server Development Workflow

This document outlines the optimized workflow for API server development to speed up backend testing cycles.

## Quick Reference Commands

### Initial Setup (One-time)
```bash
# Start all services (including database dependencies)
./scripts/start.sh -d
```

### API Development Cycle

#### Option 1: Full API Server Rebuild (Recommended for major changes)
```bash
# Rebuild only the API server container
./scripts/rebuild-api.sh
```

#### Option 2: Quick Development Commands (Fastest for minor changes)
```bash
# Restart API server after code changes
./scripts/dev-api.sh restart

# Watch API server logs
./scripts/dev-api.sh logs

# Check API server status and health
./scripts/dev-api.sh status
./scripts/dev-api.sh health
```

## Development Workflow Options

### 🚀 Fast Development (Recommended)

Since the Docker setup uses volume mounting (`./backend:/app`) with nodemon, your code changes trigger automatic server restarts.

**Typical workflow:**
1. Make code changes in your editor
2. Nodemon automatically detects changes and restarts the server
3. Test API endpoints
4. If container becomes unresponsive: `./scripts/dev-api.sh restart`

### 🔧 Medium Speed - API Container Rebuild

When you need to rebuild the API container (new dependencies, major changes):

```bash
# Quick rebuild (preserves other services)
./scripts/rebuild-api.sh

# With verbose output
./scripts/rebuild-api.sh -v

# Force npm install (if package.json changed)
./scripts/rebuild-api.sh -f
```

### 🐌 Full Environment Rebuild

Only use when database schema or infrastructure changes are needed:

```bash
./scripts/stop.sh
./scripts/start.sh -b -d
```

## Useful Development Commands

### API Container Management
```bash
# Restart API server container
./scripts/dev-api.sh restart

# View real-time logs
./scripts/dev-api.sh logs

# Check container status
./scripts/dev-api.sh status

# Check API health
./scripts/dev-api.sh health

# Access container shell for debugging
./scripts/dev-api.sh shell
```

### API Testing & Development
```bash
# Run linter
./scripts/dev-api.sh lint

# Run tests
./scripts/dev-api.sh test

# Install new npm packages
./scripts/dev-api.sh install

# Test authentication endpoint
./scripts/dev-api.sh test-auth

# Test all main endpoints
./scripts/dev-api.sh test-endpoints
```

### Manual API Testing
```bash
# Test health endpoint
curl http://localhost:3001/health

# Test authentication (from README example)
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ava@bluesky.local",
    "password": "password123"
  }'

# Test base API endpoint
curl http://localhost:3001/api/v1
```

## Troubleshooting

### API Server Won't Start
1. Check container status: `./scripts/dev-api.sh status`
2. View logs: `./scripts/dev-api.sh logs`
3. Check if database services are running: `docker-compose ps dynamodb-local localstack`
4. Try restarting: `./scripts/dev-api.sh restart`
5. If still failing, rebuild: `./scripts/rebuild-api.sh`

### Nodemon Not Restarting
1. Check logs for file watching issues: `./scripts/dev-api.sh logs`
2. Restart API server: `./scripts/dev-api.sh restart`
3. Verify volume mounting is working: `./scripts/dev-api.sh shell`

### Database Connection Issues
1. Ensure DynamoDB Local is running: `curl http://localhost:8000`
2. Ensure LocalStack is running: `curl http://localhost:4566`
3. Check API logs for connection errors: `./scripts/dev-api.sh logs`
4. Restart database services if needed: `docker-compose restart dynamodb-local localstack`

### New Dependencies Not Working
```bash
# Force rebuild with npm install
./scripts/rebuild-api.sh -f
```

### Authentication/Authorization Issues
```bash
# Test auth endpoint specifically
./scripts/dev-api.sh test-auth

# Check if user pool is configured in LocalStack
curl http://localhost:4566/cognito-idp
```

## Time Comparison

| Method | Time | Use Case |
|--------|------|----------|
| Nodemon Auto-restart | ~2-5s | Code changes |
| Container Restart | ~10-20s | Container issues |
| API Server Rebuild | ~30-90s | New dependencies |
| Full Environment | ~2-5min | Database/infrastructure changes |

## Tips for Faster Development

1. **Use Nodemon Auto-restart**: Make small incremental changes to leverage automatic restarts
2. **Keep Database Services Running**: API server depends on DynamoDB Local and LocalStack
3. **Use Quick Commands**: Prefer `./scripts/dev-api.sh restart` over rebuilding
4. **Monitor Logs**: Keep logs open to catch issues early: `./scripts/dev-api.sh logs`
5. **Test Endpoints**: Use built-in test commands to verify functionality quickly
6. **Batch Changes**: Group related changes before testing

## Available URLs & Services

- **API Server**: http://localhost:3001 (main API)
- **DynamoDB Local**: http://localhost:8000 (database)
- **DynamoDB Admin**: http://localhost:8001 (database UI)
- **LocalStack**: http://localhost:4566 (AWS services simulation)
- **Frontend**: http://localhost:3000 (client application)

## Common API Endpoints

Based on the project structure, these endpoints should be available:

- `GET http://localhost:3001/health` - Health check
- `POST http://localhost:3001/api/v1/auth/login` - User authentication
- `GET http://localhost:3001/api/v1/properties` - List properties
- `GET http://localhost:3001/api/v1/units` - List units
- `GET http://localhost:3001/api/v1/leases` - List leases
- `GET http://localhost:3001/api/v1/workorders` - List work orders
- `GET http://localhost:3001/api/v1/payments` - List payments
- `GET http://localhost:3001/api/v1/users` - List users

Use `./scripts/dev-api.sh test-endpoints` for automated endpoint testing.