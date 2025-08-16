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
    echo "DynamoDB Local service management"
    echo ""
    echo "Commands:"
    echo "  start                Start DynamoDB Local"
    echo "  stop                 Stop DynamoDB Local"
    echo "  restart              Restart DynamoDB Local"
    echo "  status               Check DynamoDB Local status"
    echo "  logs                 Show DynamoDB Local logs"
    echo "  shell                Access DynamoDB Local container shell"
    echo "  health               Check DynamoDB Local health"
    echo "  reset                Reset DynamoDB data (recreate container)"
    echo "  test                 Test DynamoDB connectivity"
    echo ""
    echo "Examples:"
    echo "  $0 start             # Start DynamoDB Local"
    echo "  $0 logs              # Watch DynamoDB logs"
    echo "  $0 health            # Check if DynamoDB is responding"
    echo "  $0 reset             # Reset all data"
}

# Change to the script directory
cd "$(dirname "$0")/.."

case "${1:-help}" in
    start)
        log "🚀 Starting DynamoDB Local..."
        docker-compose up -d dynamodb-local
        sleep 3
        
        # Check if container is running
        if docker-compose ps dynamodb-local | grep -q "Up"; then
            success "✅ DynamoDB Local started successfully"
            log "   - Endpoint: http://localhost:8000"
            log "   - Status: $(docker-compose ps dynamodb-local --format 'table {{.Status}}')"
        else
            error "❌ Failed to start DynamoDB Local"
        fi
        ;;
        
    stop)
        log "🛑 Stopping DynamoDB Local..."
        docker-compose stop dynamodb-local
        success "✅ DynamoDB Local stopped"
        ;;
        
    restart)
        log "🔄 Restarting DynamoDB Local..."
        docker-compose restart dynamodb-local
        sleep 3
        
        # Check if container is running
        if docker-compose ps dynamodb-local | grep -q "Up"; then
            success "✅ DynamoDB Local restarted successfully"
            log "   - Endpoint: http://localhost:8000"
        else
            warning "⚠️  DynamoDB Local may not be ready yet. Check logs with: $0 logs"
        fi
        ;;
        
    status)
        log "📊 DynamoDB Local container status:"
        docker-compose ps dynamodb-local
        echo ""
        
        # Check if container is running
        if docker-compose ps dynamodb-local | grep -q "Up"; then
            success "✅ Container is running"
            
            # Test endpoint
            if curl -s http://localhost:8000 > /dev/null 2>&1; then
                success "✅ Endpoint is accessible on http://localhost:8000"
            else
                warning "⚠️  Endpoint not accessible on http://localhost:8000"
            fi
        else
            warning "⚠️  Container is not running"
        fi
        ;;
        
    logs)
        log "📋 Showing DynamoDB Local logs (Ctrl+C to exit)..."
        docker-compose logs -f dynamodb-local
        ;;
        
    shell)
        log "🐚 Accessing DynamoDB Local container shell..."
        docker-compose exec dynamodb-local sh
        ;;
        
    health)
        log "🏥 Checking DynamoDB Local health..."
        
        # Check container status
        if ! docker-compose ps dynamodb-local | grep -q "Up"; then
            error "❌ DynamoDB Local container is not running"
        fi
        
        # Check endpoint
        if curl -s http://localhost:8000 > /dev/null 2>&1; then
            success "✅ DynamoDB Local is responding on http://localhost:8000"
        else
            error "❌ DynamoDB Local is not responding on http://localhost:8000"
        fi
        
        # Get container info
        log "📊 Container information:"
        docker-compose ps dynamodb-local --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
        ;;
        
    reset)
        log "⚠️  This will delete ALL DynamoDB data!"
        read -p "Are you sure? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            log "🗑️  Stopping and removing DynamoDB Local container..."
            docker-compose stop dynamodb-local
            docker-compose rm -f dynamodb-local
            
            # Remove volume if it exists
            docker volume rm local-development_dynamodb_data 2>/dev/null || true
            
            log "🚀 Starting fresh DynamoDB Local..."
            docker-compose up -d dynamodb-local
            sleep 5
            
            if curl -s http://localhost:8000 > /dev/null 2>&1; then
                success "✅ DynamoDB Local reset completed"
                log "   - Fresh instance running on http://localhost:8000"
                log "   - No tables or data present"
            else
                error "❌ Failed to start fresh DynamoDB Local instance"
            fi
        else
            log "Reset cancelled"
        fi
        ;;
        
    test)
        log "🧪 Testing DynamoDB Local connectivity..."
        
        # Test basic connectivity
        if curl -s http://localhost:8000 > /dev/null 2>&1; then
            success "✅ Basic connectivity test passed"
        else
            error "❌ Basic connectivity test failed"
        fi
        
        # Test with AWS CLI if available
        if command -v aws &> /dev/null; then
            log "🧪 Testing with AWS CLI..."
            if aws dynamodb list-tables \
                --endpoint-url http://localhost:8000 \
                --region us-east-1 \
                --output table 2>/dev/null; then
                success "✅ AWS CLI test passed"
            else
                warning "⚠️  AWS CLI test failed (this is normal if no tables exist)"
            fi
        else
            log "💡 Install AWS CLI for advanced testing"
        fi
        
        # Show response from endpoint
        log "📨 DynamoDB endpoint response:"
        RESPONSE=$(curl -s http://localhost:8000 2>/dev/null || echo "No response")
        echo "$RESPONSE" | head -3
        ;;
        
    help|--help|-h)
        print_usage
        ;;
        
    *)
        error "Unknown command: $1"
        ;;
esac