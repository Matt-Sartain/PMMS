#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
VERBOSE=false
FORCE_INSTALL=false

print_usage() {
    echo "Usage: $0 [OPTIONS]"
    echo "Rebuild and redeploy only the API server for faster backend testing"
    echo ""
    echo "Options:"
    echo "  -v, --verbose        Enable verbose output"
    echo "  -f, --force-install  Force npm install (rebuild node_modules)"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                   # Quick API server rebuild"
    echo "  $0 -v                # Rebuild with verbose output"
    echo "  $0 -f                # Force npm install and rebuild"
}

log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -f|--force-install)
            FORCE_INSTALL=true
            shift
            ;;
        -h|--help)
            print_usage
            exit 0
            ;;
        *)
            error "Unknown option: $1"
            ;;
    esac
done

log "🚀 Rebuilding API server for faster backend testing"

# Check prerequisites
if ! command -v docker &> /dev/null; then
    error "Docker is not installed. Please install Docker first."
fi

if ! command -v docker-compose &> /dev/null; then
    error "Docker Compose is not installed. Please install Docker Compose first."
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    error "Docker is not running. Please start Docker first."
fi

# Change to the script directory
cd "$(dirname "$0")/.."

# Check if database services are running
log "Checking if database services are running..."
DB_SERVICES_RUNNING=$(docker-compose ps --services --filter status=running | grep -E "(dynamodb-local|localstack)" | wc -l)

if [[ $DB_SERVICES_RUNNING -eq 0 ]]; then
    warning "⚠️  Database services (DynamoDB/LocalStack) don't appear to be running."
    warning "API server needs these to function properly."
    echo ""
    read -p "Continue with API rebuild anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log "Cancelled by user"
        exit 0
    fi
fi

# Stop API server if running
log "Stopping API server..."
docker-compose stop api-server 2>/dev/null || true

# Remove API server container to ensure clean rebuild
log "Removing old API server container..."
docker-compose rm -f api-server 2>/dev/null || true

# Remove API server image if force install is requested
if [[ "$FORCE_INSTALL" == true ]]; then
    log "Force install requested - removing API server image..."
    docker image rm local-development_api-server 2>/dev/null || true
    docker image rm $(docker images local-development_api-server -q) 2>/dev/null || true
fi

# Build and start API server
log "Building and starting API server..."

BUILD_CMD="docker-compose up -d --build api-server"

if [[ "$VERBOSE" == true ]]; then
    BUILD_CMD="docker-compose up -d --build --verbose api-server"
fi

eval $BUILD_CMD

# Wait for API server to be ready
log "Waiting for API server to be ready..."
sleep 5

# Check if API server is running
API_CONTAINER_ID=$(docker-compose ps -q api-server)
if [[ -z "$API_CONTAINER_ID" ]]; then
    error "API server container failed to start"
fi

# Check API server health
log "Checking API server health..."
RETRY_COUNT=0
MAX_RETRIES=30

while [[ $RETRY_COUNT -lt $MAX_RETRIES ]]; do
    if curl -s http://localhost:3001/health > /dev/null 2>&1; then
        success "✅ API server is running on http://localhost:3001"
        break
    elif curl -s http://localhost:3001 > /dev/null 2>&1; then
        success "✅ API server is running on http://localhost:3001 (no health endpoint)"
        break
    else
        ((RETRY_COUNT++))
        if [[ $RETRY_COUNT -eq $MAX_RETRIES ]]; then
            warning "⚠️  API server may not be ready yet (timed out after 30 attempts)"
            break
        fi
        sleep 1
    fi
done

# Show container status
log "API server container status:"
docker-compose ps api-server

echo ""
success "🎉 API server rebuild completed!"
echo ""
log "API server is available at: http://localhost:3001"
echo ""
log "Useful commands for testing:"
echo "  📋 View API logs:          docker-compose logs -f api-server"
echo "  🔄 Restart API:            docker-compose restart api-server"
echo "  🛠️  Rebuild again:          $0"
echo "  ⏹️  Stop API only:          docker-compose stop api-server"
echo "  🧪 Test API endpoint:      curl http://localhost:3001/health"
echo ""

# Test a basic endpoint
log "Testing basic API connectivity..."
if curl -s http://localhost:3001 > /dev/null 2>&1; then
    success "✅ API server is responding to requests"
    
    # Try to test auth endpoint as mentioned in README
    log "Testing auth endpoint..."
    if curl -s -X POST http://localhost:3001/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"test","password":"test"}' > /dev/null 2>&1; then
        success "✅ Auth endpoint is accessible"
    else
        warning "⚠️  Auth endpoint may not be ready or requires setup"
    fi
else
    warning "⚠️  API server is not responding yet"
fi

# Show recent logs
if [[ "$VERBOSE" == true ]]; then
    log "Recent API server logs:"
    docker-compose logs --tail=20 api-server
fi