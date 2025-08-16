# Property Management System - Local Development Guide

A complete Docker-based local development environment for testing the multi-tenant property management system with DynamoDB Local, mock authentication, and full-stack development capabilities.

## 🏗️ Architecture Overview

This local development setup includes:

- **DynamoDB Local** - Local AWS DynamoDB instance with admin UI
- **LocalStack** - Mock AWS services (Cognito, S3, API Gateway, Lambda)
- **Node.js API Server** - Express.js backend with authentication and business logic
- **React Frontend** - Material-UI based web application
- **Nginx** - Reverse proxy for local development
- **Redis** - Session storage and caching
- **MailHog** - Email testing service
- **Jaeger** - Distributed tracing (optional)

## 🚀 Quick Start

### Prerequisites

- **Docker** and **Docker Compose** installed
- **Node.js 18+** (for local development outside containers)
- **Git** for version control

### 1. Start the Development Environment

```bash
# Start all services in background
./scripts/start.sh -d

# Or start in foreground (with logs)
./scripts/start.sh

# Force rebuild containers
./scripts/start.sh -b -d
```

### 2. Access the Applications

Once started, you can access:

- **🌐 Frontend Application**: http://localhost:3000
- **🔌 Backend API**: http://localhost:3001
- **📊 DynamoDB Admin**: http://localhost:8001
- **📧 Email Testing (MailHog)**: http://localhost:8025
- **🔍 Distributed Tracing**: http://localhost:16686
- **🌐 Nginx Proxy**: http://localhost:8080

### 3. Login with Demo Accounts

The system comes with pre-seeded test data:

**Tenant 1 - BlueSky Property Management:**
- **👤 Landlord**: `ava@bluesky.local` / `password123`
- **🏠 Tenant**: `ben.tenant@local.com` / `password123` 
- **🔧 Worker**: `casey@maint.local` / `password123`

**Tenant 2 - Harbour Homes:**
- **👤 Landlord**: `hannah@harbour.local` / `password123`

### 4. Stop the Environment

```bash
# Stop services (keep data)
./scripts/stop.sh

# Stop services and remove all data
./scripts/stop.sh -v
```

## 📁 Project Structure

```
local-development/
├── docker-compose.yml           # Main Docker Compose configuration
├── db-init/                     # Database initialization
│   ├── create-tables.js         # DynamoDB table creation
│   ├── seed-data.js            # Sample data seeding
│   └── wait-for-db.js          # Database readiness check
├── backend/                     # Node.js API server
│   ├── src/
│   │   ├── routes/              # API route handlers
│   │   ├── services/            # Business logic services
│   │   ├── middleware/          # Authentication & error handling
│   │   └── server.js           # Express server setup
│   └── Dockerfile              # Backend container
├── frontend/                    # React TypeScript application
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── pages/              # Page components
│   │   ├── contexts/           # React contexts
│   │   └── services/           # API client
│   └── Dockerfile.dev          # Frontend development container
├── scripts/                     # Development utilities
│   ├── start.sh                # Start environment
│   ├── stop.sh                 # Stop environment
│   ├── reset-db.sh             # Reset database
│   └── logs.sh                 # View service logs
└── nginx/                       # Reverse proxy configuration
```

## 🛠️ Development Workflow

### Quick Development Scripts

```bash
# Application Management
./scripts/dev-api.sh restart        # Restart API server
./scripts/dev-frontend.sh restart   # Restart frontend
./scripts/dev-frontend.sh build     # Test TypeScript build

# Service Management  
./scripts/dev-dynamodb.sh start     # Start DynamoDB Local only
./scripts/dev-localstack.sh start   # Start LocalStack only
./scripts/dev-db.sh health          # Check database health

# Full Stack Operations
./scripts/start.sh -d               # Start everything
./scripts/stop.sh                   # Stop everything
```

### Database Operations

```bash
# Reset database with fresh sample data
./scripts/reset-db.sh

# Individual database control
./scripts/dev-dynamodb.sh reset     # Reset DynamoDB only
./scripts/dev-dynamodb.sh health    # Check DynamoDB health

# View database contents
# Navigate to http://localhost:8001
```

### Viewing Logs

```bash
# View all service logs
./scripts/logs.sh

# Follow logs from specific service
./scripts/logs.sh -f api-server

# View last 50 lines from frontend
./scripts/logs.sh -t 50 frontend
```

### Available Services

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | React web application |
| API Server | http://localhost:3001 | Backend REST API |
| API Health | http://localhost:3001/health | Server health check |
| API Docs | http://localhost:3001/api/v1 | API documentation |
| DynamoDB Local | http://localhost:8000 | Local DynamoDB instance |
| DynamoDB Admin | http://localhost:8001 | Database management UI |
| LocalStack | http://localhost:4566 | Mock AWS services |
| MailHog | http://localhost:8025 | Email testing UI |
| Jaeger | http://localhost:16686 | Distributed tracing |
| Nginx Proxy | http://localhost:8080 | Load balancer |

## 🔧 API Testing

### Authentication

```bash
# Login to get JWT token
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ava@bluesky.local",
    "password": "password123"
  }'

# Get user profile (requires token)
curl -X GET http://localhost:3001/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Properties API

```bash
# Get all properties (landlord only)
curl -X GET http://localhost:3001/api/v1/properties \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Create new property
curl -X POST http://localhost:3001/api/v1/properties \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Property",
    "address": {
      "line1": "123 Test St",
      "city": "Halifax",
      "province": "NS",
      "postal": "B3H 1A1"
    }
  }'
```

### Work Orders API

```bash
# Get work orders
curl -X GET http://localhost:3001/api/v1/workorders \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Filter by status
curl -X GET "http://localhost:3001/api/v1/workorders?status=open" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🗄️ Database Schema

The local DynamoDB uses the same single-table design as production:

### Main Table: `pm-app-local`

**Primary Key**: `pk` (partition key), `sk` (sort key)

**Global Secondary Indexes**:
- **GSI1**: Email-based user lookups (`gsi1pk`, `gsi1sk`)
- **GSI2**: Work order status queries (`gsi2pk`, `gsi2sk`)
- **GSI3**: Lease and payment queries (`gsi3pk`, `gsi3sk`)

### Sample Data Structure

```javascript
// Tenant metadata
{
  pk: "TENANT#tenant-001#META",
  sk: "TENANT#tenant-001",
  entity: "TENANT",
  tenantId: "tenant-001",
  name: "BlueSky Property Management"
}

// User record
{
  pk: "TENANT#tenant-001#USER#user-1001",
  sk: "USER#user-1001",
  entity: "USER",
  tenantId: "tenant-001",
  userId: "user-1001",
  role: "LANDLORD",
  email: "ava@bluesky.local",
  gsi1pk: "EMAIL#ava@bluesky.local",
  gsi1sk: "TENANT#tenant-001#USER#user-1001"
}
```

## 🧪 Testing Features

### Multi-Tenant Isolation

1. Login as different users from different tenants
2. Verify data isolation between tenants
3. Test role-based access control

### Access Patterns

- **Email login**: Uses GSI1 for fast user lookup
- **Work order filtering**: Uses GSI2 for status-based queries
- **Payment history**: Uses GSI3 for lease-specific payments

### Real-time Features

- **WebSocket connections** for live notifications
- **Message threads** for tenant/landlord communication
- **Work order updates** with real-time status changes

## 🔍 Debugging

### Common Issues

**Services not starting:**
```bash
# Check Docker status
docker info

# View service status
docker-compose ps

# Rebuild containers
./scripts/start.sh -b
```

**Database connection errors:**
```bash
# Reset database
./scripts/reset-db.sh

# Check DynamoDB Local logs
./scripts/logs.sh dynamodb-local
```

**Frontend not loading:**
```bash
# Check frontend logs
./scripts/logs.sh -f frontend

# Verify API connectivity
curl http://localhost:3001/health
```

### Service Health Checks

```bash
# API Server health
curl http://localhost:3001/health

# DynamoDB Local
curl http://localhost:8000

# Frontend (should return HTML)
curl http://localhost:3000
```

## 📊 Monitoring

### Log Aggregation

All services output structured logs that can be viewed with:

```bash
# All services
./scripts/logs.sh

# Specific service with follow
./scripts/logs.sh -f api-server

# With custom tail count
./scripts/logs.sh -t 200 frontend
```

### Performance Monitoring

- **Jaeger UI**: http://localhost:16686 for distributed tracing
- **API Response Times**: Check `/health` endpoint
- **Database Performance**: Monitor DynamoDB Admin UI

## 🔐 Security Considerations

### Local Development Only

⚠️ **This setup is for local development only** and includes:

- Hardcoded passwords (`password123`)
- Mock JWT authentication
- Disabled security features for easier testing
- Open CORS policies
- Plain HTTP (no HTTPS)

### Production Differences

In production, this system uses:
- AWS Cognito for authentication
- Proper password policies
- HTTPS encryption
- AWS IAM roles and policies
- VPC network isolation

## 🚀 Advanced Usage

### Custom Environment Variables

Create `.env` files in respective service directories:

```bash
# backend/.env
NODE_ENV=development
JWT_SECRET=your-custom-secret
CORS_ORIGIN=http://localhost:3000

# frontend/.env
REACT_APP_API_URL=http://localhost:3001/api/v1
REACT_APP_DEBUG=true
```

### Extending the System

1. **Add new API endpoints**: Create routes in `backend/src/routes/`
2. **Add frontend pages**: Create components in `frontend/src/pages/`
3. **Modify database schema**: Update `db-init/create-tables.js`
4. **Add new services**: Extend `docker-compose.yml`

### Integration Testing

```bash
# Run API tests (if implemented)
docker-compose exec api-server npm test

# Run frontend tests
docker-compose exec frontend npm test

# Database integration tests
docker-compose run --rm db-init npm run test
```

## 📚 Additional Resources

- [DynamoDB Local Documentation](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBLocal.html)
- [LocalStack Documentation](https://docs.localstack.cloud/)
- [React Query Documentation](https://react-query.tanstack.com/)
- [Material-UI Documentation](https://mui.com/)

## 🆘 Support

For issues with the local development environment:

1. Check the troubleshooting section above
2. Review service logs with `./scripts/logs.sh`
3. Reset the environment with `./scripts/stop.sh -v && ./scripts/start.sh -b`
4. Check Docker system status and resources

---

**Happy coding!** 🎉