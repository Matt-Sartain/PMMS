# Frontend Development Workflow

This document outlines the optimized workflow for frontend development to speed up testing cycles.

## Technology Stack

- **Framework**: React 18 with TypeScript
- **UI Library**: Material-UI (MUI) 5
- **Form Handling**: Formik + Yup validation
- **HTTP Client**: Axios with typed API calls
- **State Management**: React Context + React Query
- **Notifications**: React Hot Toast
- **Routing**: React Router DOM v6

## Quick Reference Commands

### Initial Setup (One-time)
```bash
# Start all services
./scripts/start.sh -d
```

### Frontend Development Cycle

#### Option 1: Full Frontend Rebuild (Recommended for major changes)
```bash
# Rebuild only the frontend container
./scripts/rebuild-frontend.sh
```

#### Option 2: Quick Development Commands (Fastest for minor changes)
```bash
# Restart frontend after code changes
./scripts/dev-frontend.sh restart

# Watch frontend logs
./scripts/dev-frontend.sh logs

# Check frontend status
./scripts/dev-frontend.sh status
```

## Development Workflow Options

### 🚀 Fast Development (Recommended)

Since the Docker setup uses volume mounting (`./frontend:/app`), your code changes are automatically synced to the container. The React dev server has hot reloading enabled.

**Typical workflow:**
1. Make code changes in your editor
2. Changes are automatically detected by React dev server
3. Browser refreshes automatically
4. If container becomes unresponsive: `./scripts/dev-frontend.sh restart`

### 🔧 Medium Speed - Frontend Container Rebuild

When you need to rebuild the frontend container (new dependencies, TypeScript changes, major changes):

```bash
# Quick rebuild (preserves other services)
./scripts/rebuild-frontend.sh

# With verbose output
./scripts/rebuild-frontend.sh -v

# Force npm install (if package.json changed with new TypeScript deps)
./scripts/rebuild-frontend.sh -f
```

### 🐌 Full Environment Rebuild

Only use when backend/database changes are needed:

```bash
./scripts/stop.sh
./scripts/start.sh -b -d
```

## Useful Development Commands

### Frontend Container Management
```bash
# Restart frontend container
./scripts/dev-frontend.sh restart

# View real-time logs
./scripts/dev-frontend.sh logs

# Check container status
./scripts/dev-frontend.sh status

# Access container shell for debugging
./scripts/dev-frontend.sh shell
```

### Frontend Testing & Building
```bash
# Run linter
./scripts/dev-frontend.sh lint

# Test production build
./scripts/dev-frontend.sh build-test

# Install new npm packages
./scripts/dev-frontend.sh install
```

## Troubleshooting

### Frontend Won't Start
1. Check container status: `./scripts/dev-frontend.sh status`
2. View logs: `./scripts/dev-frontend.sh logs`
3. Try restarting: `./scripts/dev-frontend.sh restart`
4. If still failing, rebuild: `./scripts/rebuild-frontend.sh`

### Hot Reload Not Working
1. Restart frontend: `./scripts/dev-frontend.sh restart`
2. Check if files are being watched: `./scripts/dev-frontend.sh logs`
3. Verify volume mounting is working: `./scripts/dev-frontend.sh shell`

### New Dependencies Not Working
```bash
# Force rebuild with npm install
./scripts/rebuild-frontend.sh -f
```

### Performance Issues
1. Check Docker resources (CPU/Memory)
2. Ensure only necessary services are running
3. Use `./scripts/dev-frontend.sh restart` instead of full rebuilds

## Time Comparison

| Method | Time | Use Case |
|--------|------|----------|
| Hot Reload | ~1-3s | Code changes |
| Container Restart | ~10-15s | Container issues |
| Frontend Rebuild | ~30-60s | New dependencies |
| Full Environment | ~2-5min | Backend/DB changes |

## Tips for Faster Development

1. **Use Hot Reload**: Make small incremental changes to leverage React's hot reloading
2. **Keep Services Running**: Don't stop the entire environment unless necessary  
3. **Use Quick Commands**: Prefer `./scripts/dev-frontend.sh restart` over rebuilding
4. **Monitor Logs**: Keep logs open to catch issues early: `./scripts/dev-frontend.sh logs`
5. **Batch Changes**: If making multiple related changes, group them before testing

## Available URLs

- **Frontend**: http://localhost:3000 (main application)
- **API Server**: http://localhost:3001 (backend API)
- **DynamoDB Admin**: http://localhost:8001 (database UI)
- **MailHog**: http://localhost:8025 (email testing)