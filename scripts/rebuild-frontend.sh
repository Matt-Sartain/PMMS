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
    echo "Rebuild and redeploy only the frontend service for faster testing"
    echo ""
    echo "Options:"
    echo "  -v, --verbose        Enable verbose output"
    echo "  -f, --force-install  Force npm install (rebuild node_modules)"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                   # Quick frontend rebuild"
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

log "🚀 Rebuilding frontend service for faster testing"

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

# Check if other services are running
log "Checking if other services are running..."
OTHER_SERVICES_RUNNING=$(docker-compose ps --services --filter status=running | grep -v frontend | wc -l)

if [[ $OTHER_SERVICES_RUNNING -eq 0 ]]; then
    warning "⚠️  Other services don't appear to be running."
    warning "You may want to start the full environment first with: ./scripts/start.sh -d"
    echo ""
    read -p "Continue with frontend-only rebuild? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log "Cancelled by user"
        exit 0
    fi
fi

# Stop frontend service if running
log "Stopping frontend service..."
docker-compose stop frontend 2>/dev/null || true

# Remove frontend container to ensure clean rebuild
log "Removing old frontend container..."
docker-compose rm -f frontend 2>/dev/null || true

# Remove frontend image if force install is requested
if [[ "$FORCE_INSTALL" == true ]]; then
    log "Force install requested - removing frontend image..."
    docker image rm local-development_frontend 2>/dev/null || true
    docker image rm $(docker images local-development_frontend -q) 2>/dev/null || true
fi

# Build and start frontend service
log "Building and starting frontend service..."

BUILD_CMD="docker-compose up -d --build frontend"

if [[ "$VERBOSE" == true ]]; then
    BUILD_CMD="docker-compose up -d --build --verbose frontend"
fi

eval $BUILD_CMD

# Wait for frontend to be ready
log "Waiting for frontend to be ready..."
sleep 5

# Check if frontend is running
FRONTEND_CONTAINER_ID=$(docker-compose ps -q frontend)
if [[ -z "$FRONTEND_CONTAINER_ID" ]]; then
    error "Frontend container failed to start"
fi

# Check frontend health
log "Checking frontend health..."
RETRY_COUNT=0
MAX_RETRIES=30

while [[ $RETRY_COUNT -lt $MAX_RETRIES ]]; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        success "✅ Frontend is running on http://localhost:3000"
        break
    else
        ((RETRY_COUNT++))
        if [[ $RETRY_COUNT -eq $MAX_RETRIES ]]; then
            warning "⚠️  Frontend may not be ready yet (timed out after 30 attempts)"
            break
        fi
        sleep 1
    fi
done

# Show container status
log "Frontend container status:"
docker-compose ps frontend

echo ""
success "🎉 Frontend rebuild completed!"
echo ""
log "Frontend is available at: http://localhost:3000"
echo ""
log "Useful commands for testing:"
echo "  📋 View frontend logs:     docker-compose logs -f frontend"
echo "  🔄 Restart frontend:       docker-compose restart frontend"
echo "  🛠️  Rebuild again:          $0"
echo "  ⏹️  Stop frontend only:     docker-compose stop frontend"
echo ""

# Show recent logs
if [[ "$VERBOSE" == true ]]; then
    log "Recent frontend logs:"
    docker-compose logs --tail=20 frontend
fi