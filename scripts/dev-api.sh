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

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_usage() {
    echo "Usage: $0 [COMMAND]"
    echo "Fast API server development commands"
    echo ""
    echo "Commands:"
    echo "  restart              Restart API server container (preserves node_modules)"
    echo "  logs                 Show API server logs in real-time"
    echo "  status               Check API server container status"
    echo "  health               Check API server health endpoint"
    echo "  shell                Access API server container shell"
    echo "  install              Run npm install inside container"
    echo "  lint                 Run npm run lint inside container"
    echo "  test                 Run npm test inside container"
    echo "  test-auth            Test authentication endpoint"
    echo "  test-endpoints       Test all main API endpoints"
    echo ""
    echo "Examples:"
    echo "  $0 restart           # Restart API server after code changes"
    echo "  $0 logs              # Watch API server logs"
    echo "  $0 health            # Check if API is responding"
    echo "  $0 test-auth         # Test login endpoint"
}

# Change to the script directory
cd "$(dirname "$0")/.."

case "${1:-help}" in
    restart)
        log "🔄 Restarting API server container..."
        docker-compose restart api-server
        sleep 3
        
        # Check if it's running
        if curl -s http://localhost:3001 > /dev/null 2>&1; then
            success "✅ API server restarted successfully - http://localhost:3001"
        else
            log "API server is starting up... checking logs:"
            docker-compose logs --tail=10 api-server
        fi
        ;;
        
    logs)
        log "📋 Showing API server logs (Ctrl+C to exit)..."
        docker-compose logs -f api-server
        ;;
        
    status)
        log "📊 API server container status:"
        docker-compose ps api-server
        echo ""
        log "API server health check:"
        if curl -s http://localhost:3001 > /dev/null 2>&1; then
            success "✅ API server is accessible on http://localhost:3001"
        else
            error "❌ API server is not accessible on http://localhost:3001"
        fi
        ;;
        
    health)
        log "🏥 Checking API server health..."
        
        # Try health endpoint first
        if curl -s http://localhost:3001/health 2>/dev/null; then
            success "✅ Health endpoint responded"
        elif curl -s http://localhost:3001 > /dev/null 2>&1; then
            success "✅ API server is responding (no dedicated health endpoint)"
        else
            error "❌ API server is not responding"
        fi
        ;;
        
    shell)
        log "🐚 Accessing API server container shell..."
        docker-compose exec api-server sh
        ;;
        
    install)
        log "📦 Running npm install in API server container..."
        docker-compose exec api-server npm install
        success "✅ npm install completed"
        ;;
        
    lint)
        log "🔍 Running lint check..."
        docker-compose exec api-server npm run lint
        ;;
        
    test)
        log "🧪 Running tests..."
        docker-compose exec api-server npm test
        ;;
        
    test-auth)
        log "🔑 Testing authentication endpoint..."
        echo ""
        log "Testing with demo credentials from README..."
        
        # Test with demo user from README
        RESPONSE=$(curl -s -X POST http://localhost:3001/api/v1/auth/login \
          -H "Content-Type: application/json" \
          -d '{
            "email": "ava@bluesky.local",
            "password": "password123"
          }' 2>/dev/null)
        
        if [ $? -eq 0 ] && [ ! -z "$RESPONSE" ]; then
            success "✅ Auth endpoint responded:"
            echo "$RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$RESPONSE"
        else
            warning "⚠️  Auth endpoint may not be ready or credentials invalid"
            log "Response: $RESPONSE"
        fi
        ;;
        
    test-endpoints)
        log "🔍 Testing main API endpoints..."
        echo ""
        
        BASE_URL="http://localhost:3001"
        
        # Test base endpoint
        log "Testing base endpoint..."
        if curl -s "$BASE_URL" > /dev/null 2>&1; then
            success "✅ Base endpoint: $BASE_URL"
        else
            error "❌ Base endpoint: $BASE_URL"
        fi
        
        # Test health endpoint
        log "Testing health endpoint..."
        if curl -s "$BASE_URL/health" > /dev/null 2>&1; then
            success "✅ Health endpoint: $BASE_URL/health"
        else
            warning "⚠️  Health endpoint: $BASE_URL/health (may not exist)"
        fi
        
        # Test API v1 base
        log "Testing API v1 base..."
        if curl -s "$BASE_URL/api/v1" > /dev/null 2>&1; then
            success "✅ API v1 base: $BASE_URL/api/v1"
        else
            warning "⚠️  API v1 base: $BASE_URL/api/v1"
        fi
        
        # Test auth endpoint structure
        log "Testing auth endpoint availability..."
        RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/auth/login" \
          -H "Content-Type: application/json" \
          -d '{}' 2>/dev/null)
        
        if [ $? -eq 0 ]; then
            success "✅ Auth endpoint accessible: $BASE_URL/api/v1/auth/login"
        else
            warning "⚠️  Auth endpoint: $BASE_URL/api/v1/auth/login"
        fi
        
        echo ""
        log "📋 For detailed API testing, check the logs: ./scripts/dev-api.sh logs"
        ;;
        
    help|--help|-h)
        print_usage
        ;;
        
    *)
        error "Unknown command: $1"
        ;;
esac