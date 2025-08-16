#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
DETACHED=false
BUILD=false
VERBOSE=false

print_usage() {
    echo "Usage: $0 [OPTIONS]"
    echo "Start the Property Management System local development environment"
    echo ""
    echo "Options:"
    echo "  -d, --detached       Run in detached mode (background)"
    echo "  -b, --build          Force rebuild of containers"
    echo "  -v, --verbose        Enable verbose output"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                   # Start in foreground"
    echo "  $0 -d                # Start in background"
    echo "  $0 -b                # Rebuild and start"
    echo "  $0 -d -b             # Rebuild and start in background"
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
        -d|--detached)
            DETACHED=true
            shift
            ;;
        -b|--build)
            BUILD=true
            shift
            ;;
        -v|--verbose)
            VERBOSE=true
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

log "Starting Property Management System local development environment"

# Check prerequisites
log "Checking prerequisites..."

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

success "Prerequisites check passed"

# Change to the script directory
cd "$(dirname "$0")/.."

# Build containers if requested
if [[ "$BUILD" == true ]]; then
    log "Building containers..."
    if [[ "$VERBOSE" == true ]]; then
        docker-compose build --no-cache
    else
        docker-compose build --no-cache --quiet
    fi
    success "Containers built successfully"
fi

# Start services
log "Starting services..."

DOCKER_COMPOSE_CMD="docker-compose up"

if [[ "$DETACHED" == true ]]; then
    DOCKER_COMPOSE_CMD="$DOCKER_COMPOSE_CMD -d"
fi

if [[ "$BUILD" == true ]]; then
    DOCKER_COMPOSE_CMD="$DOCKER_COMPOSE_CMD --build"
fi

if [[ "$VERBOSE" == true ]]; then
    DOCKER_COMPOSE_CMD="$DOCKER_COMPOSE_CMD --verbose"
fi

# Execute the docker-compose command
eval $DOCKER_COMPOSE_CMD

if [[ "$DETACHED" == true ]]; then
    success "Services started in background"
    
    log "Waiting for services to be ready..."
    sleep 10
    
    # Check service health
    log "Checking service health..."
    
    # Check DynamoDB
    if curl -s http://localhost:8000 > /dev/null 2>&1; then
        success "✅ DynamoDB Local is running on http://localhost:8000"
    else
        warning "⚠️  DynamoDB Local may not be ready yet"
    fi
    
    # Check API Server
    if curl -s http://localhost:3001/health > /dev/null 2>&1; then
        success "✅ API Server is running on http://localhost:3001"
    else
        warning "⚠️  API Server may not be ready yet"
    fi
    
    # Check Frontend
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        success "✅ Frontend is running on http://localhost:3000"
    else
        warning "⚠️  Frontend may not be ready yet"
    fi
    
    echo ""
    log "🎉 Development environment is starting up!"
    echo ""
    log "Available services:"
    echo "  📱 Frontend:           http://localhost:3000"
    echo "  🔌 API Server:         http://localhost:3001"
    echo "  🗄️  DynamoDB Local:     http://localhost:8000"
    echo "  📊 DynamoDB Admin:     http://localhost:8001"
    echo "  ☁️  LocalStack:        http://localhost:4566"
    echo "  📧 MailHog:           http://localhost:8025"
    echo "  🔍 Jaeger Tracing:    http://localhost:16686"
    echo "  🌐 Nginx Proxy:       http://localhost:8080"
    echo ""
    log "Useful commands:"
    echo "  📋 View logs:          docker-compose logs -f [service]"
    echo "  🔄 Restart service:    docker-compose restart [service]"
    echo "  ⏹️  Stop all:           ./scripts/stop.sh"
    echo "  🧹 Clean up:          ./scripts/clean.sh"
    echo ""
    log "Demo login credentials:"
    echo "  👤 Landlord: ava@bluesky.local / password123"
    echo "  🏠 Tenant:   ben.tenant@local.com / password123"
    echo "  🔧 Worker:   casey@maint.local / password123"
    echo ""
else
    success "Services started in foreground. Press Ctrl+C to stop."
fi