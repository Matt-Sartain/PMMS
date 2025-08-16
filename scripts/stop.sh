#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
REMOVE_VOLUMES=false

print_usage() {
    echo "Usage: $0 [OPTIONS]"
    echo "Stop the Property Management System local development environment"
    echo ""
    echo "Options:"
    echo "  -v, --volumes        Remove volumes (will delete all data)"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                   # Stop services, keep data"
    echo "  $0 -v                # Stop services and remove all data"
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
        -v|--volumes)
            REMOVE_VOLUMES=true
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

log "Stopping Property Management System local development environment"

# Change to the script directory
cd "$(dirname "$0")/.."

# Check if Docker is running
if ! docker info &> /dev/null; then
    error "Docker is not running. Cannot stop services."
fi

# Stop services
log "Stopping services..."

if [[ "$REMOVE_VOLUMES" == true ]]; then
    warning "⚠️  This will remove all data including:"
    warning "   - DynamoDB data"
    warning "   - LocalStack data"
    warning "   - Redis data"
    echo ""
    read -p "Are you sure you want to remove all data? (yes/no): " -r
    if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
        log "Operation cancelled"
        exit 0
    fi
    
    log "Stopping services and removing volumes..."
    docker-compose down -v --remove-orphans
    success "Services stopped and volumes removed"
else
    log "Stopping services (keeping data)..."
    docker-compose down --remove-orphans
    success "Services stopped"
fi

# Clean up any orphaned containers
log "Cleaning up orphaned containers..."
if [[ $(docker ps -aq --filter "name=pm-" | wc -l) -gt 0 ]]; then
    docker ps -aq --filter "name=pm-" | xargs docker rm -f 2>/dev/null || true
    success "Orphaned containers cleaned up"
else
    log "No orphaned containers found"
fi

echo ""
success "🛑 Development environment stopped successfully"

if [[ "$REMOVE_VOLUMES" == false ]]; then
    echo ""
    log "💾 Data has been preserved. You can restart with:"
    echo "  ./scripts/start.sh"
    echo ""
    log "To remove all data on next stop, use:"
    echo "  ./scripts/stop.sh -v"
fi

echo ""