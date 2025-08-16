# Services Development Workflow

This document outlines service management scripts for individual AWS and database services in the development environment.

## Available Service Scripts

### DynamoDB Local Management
**Script**: `./scripts/dev-dynamodb.sh`

Fast development commands for DynamoDB Local:

```bash
# Start/Stop Operations
./scripts/dev-dynamodb.sh start      # Start DynamoDB Local
./scripts/dev-dynamodb.sh stop       # Stop DynamoDB Local
./scripts/dev-dynamodb.sh restart    # Restart DynamoDB Local

# Monitoring & Status
./scripts/dev-dynamodb.sh status     # Check container status and endpoint
./scripts/dev-dynamodb.sh health     # Full health check with connectivity test
./scripts/dev-dynamodb.sh logs       # View real-time logs

# Maintenance
./scripts/dev-dynamodb.sh reset      # Reset all data (recreate container)
./scripts/dev-dynamodb.sh test       # Test connectivity and AWS CLI integration
./scripts/dev-dynamodb.sh shell      # Access container shell
```

**Endpoints:**
- DynamoDB Local: http://localhost:8000
- Configuration: In-memory storage for development

### LocalStack Management
**Script**: `./scripts/dev-localstack.sh`

Fast development commands for LocalStack (AWS services simulation):

```bash
# Start/Stop Operations
./scripts/dev-localstack.sh start      # Start LocalStack
./scripts/dev-localstack.sh stop       # Stop LocalStack
./scripts/dev-localstack.sh restart    # Restart LocalStack

# Monitoring & Status
./scripts/dev-localstack.sh status     # Check container status and endpoints
./scripts/dev-localstack.sh health     # Full health check with service status
./scripts/dev-localstack.sh logs       # View real-time logs

# Service Management
./scripts/dev-localstack.sh services   # List enabled AWS services
./scripts/dev-localstack.sh test       # Test connectivity and AWS CLI integration
./scripts/dev-localstack.sh ui         # Open Web UI (if available)

# Maintenance
./scripts/dev-localstack.sh reset      # Reset all AWS services data
./scripts/dev-localstack.sh shell      # Access container shell
```

**Endpoints:**
- Main API: http://localhost:4566
- Web UI: http://localhost:4571 (if available)

**Enabled AWS Services:**
- `cognito-idp` - User authentication
- `s3` - Object storage
- `apigateway` - API management
- `lambda` - Serverless functions
- `logs` - CloudWatch logs
- `iam` - Identity and access management

## Quick Reference

### Start Individual Services
```bash
# Start only DynamoDB Local
./scripts/dev-dynamodb.sh start

# Start only LocalStack
./scripts/dev-localstack.sh start

# Start both services
./scripts/dev-dynamodb.sh start && ./scripts/dev-localstack.sh start
```

### Check Service Health
```bash
# Check DynamoDB Local
./scripts/dev-dynamodb.sh health

# Check LocalStack
./scripts/dev-localstack.sh health

# Quick status check for both
./scripts/dev-dynamodb.sh status && ./scripts/dev-localstack.sh status
```

### Development Workflow
```bash
# Daily development startup
./scripts/dev-dynamodb.sh start
./scripts/dev-localstack.sh start

# Monitor services during development
./scripts/dev-dynamodb.sh logs     # In one terminal
./scripts/dev-localstack.sh logs   # In another terminal

# Reset services when needed
./scripts/dev-dynamodb.sh reset    # Clear all DynamoDB data
./scripts/dev-localstack.sh reset  # Clear all AWS services data
```

## Integration with Main Scripts

These individual service scripts complement the main development scripts:

- `./scripts/start.sh` - Starts all services (frontend, backend, database, AWS)
- `./scripts/dev-api.sh` - Backend API management
- `./scripts/dev-frontend.sh` - Frontend management
- `./scripts/dev-db.sh` - Full database stack (DynamoDB + Admin UI + initialization)

## AWS CLI Integration

Both scripts support AWS CLI testing if installed:

```bash
# Install AWS CLI for advanced testing
pip install awscli

# Test DynamoDB Local
aws dynamodb list-tables --endpoint-url http://localhost:8000 --region us-east-1

# Test LocalStack S3
aws s3 ls --endpoint-url http://localhost:4566 --region us-east-1

# Test LocalStack IAM
aws iam list-users --endpoint-url http://localhost:4566 --region us-east-1
```

## Troubleshooting

### DynamoDB Local Issues
```bash
# Check if port 8000 is in use
netstat -tulpn | grep :8000

# Reset if database is corrupted
./scripts/dev-dynamodb.sh reset

# Test connectivity
./scripts/dev-dynamodb.sh test
```

### LocalStack Issues
```bash
# LocalStack startup issues are common - try reset
./scripts/dev-localstack.sh reset

# Check available services
./scripts/dev-localstack.sh services

# Monitor startup logs
./scripts/dev-localstack.sh logs

# Port 4566 conflicts
netstat -tulpn | grep :4566
```

### Performance Tips

1. **Individual Service Management**: Start only the services you need for development
2. **DynamoDB Local**: Uses in-memory storage - very fast but data is lost on restart
3. **LocalStack**: Resource intensive - only start when testing AWS integrations
4. **Health Checks**: Use health commands to verify services before development
5. **Log Monitoring**: Keep service logs open during development to catch issues early

## Script Features

Both scripts include:
- **Colored output** for better readability
- **Health checks** with connectivity testing
- **Status monitoring** with container information
- **Error handling** with helpful error messages
- **AWS CLI integration** for advanced testing
- **Reset functionality** for clean development environments
- **Shell access** for debugging