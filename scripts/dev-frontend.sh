#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_usage() {
    echo "Usage: $0 [COMMAND]"
    echo "Fast frontend development commands"
    echo ""
    echo "Commands:"
    echo "  restart              Restart frontend container (preserves node_modules)"
    echo "  logs                 Show frontend logs in real-time"
    echo "  status               Check frontend container status"
    echo "  shell                Access frontend container shell"
    echo "  install              Run npm install inside container"
    echo "  lint                 Run npm run lint inside container"
    echo "  build-test           Run npm run build inside container"
    echo ""
    echo "Examples:"
    echo "  $0 restart           # Restart frontend after code changes"
    echo "  $0 logs              # Watch frontend logs"
    echo "  $0 shell             # Access container for debugging"
}

# Change to the script directory
cd "$(dirname "$0")/.."

case "${1:-help}" in
    restart)
        log "🔄 Restarting frontend container..."
        docker-compose restart frontend
        sleep 2
        
        # Check if it's running
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            success "✅ Frontend restarted successfully - http://localhost:3000"
        else
            log "Frontend is starting up... checking logs:"
            docker-compose logs --tail=10 frontend
        fi
        ;;
        
    logs)
        log "📋 Showing frontend logs (Ctrl+C to exit)..."
        docker-compose logs -f frontend
        ;;
        
    status)
        log "📊 Frontend container status:"
        docker-compose ps frontend
        echo ""
        log "Frontend health check:"
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            success "✅ Frontend is accessible on http://localhost:3000"
        else
            error "❌ Frontend is not accessible on http://localhost:3000"
        fi
        ;;
        
    shell)
        log "🐚 Accessing frontend container shell..."
        docker-compose exec frontend sh
        ;;
        
    install)
        log "📦 Running npm install in frontend container..."
        docker-compose exec frontend npm install
        success "✅ npm install completed"
        ;;
        
    lint)
        log "🔍 Running lint check..."
        docker-compose exec frontend npm run lint
        ;;
        
    build-test)
        log "🏗️  Testing production build..."
        docker-compose exec frontend npm run build
        success "✅ Build test completed"
        ;;
        
    help|--help|-h)
        print_usage
        ;;
        
    *)
        error "Unknown command: $1"
        ;;
esac