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
    echo "LocalStack service management"
    echo ""
    echo "Commands:"
    echo "  start                Start LocalStack"
    echo "  stop                 Stop LocalStack"
    echo "  restart              Restart LocalStack"
    echo "  status               Check LocalStack status"
    echo "  logs                 Show LocalStack logs"
    echo "  shell                Access LocalStack container shell"
    echo "  health               Check LocalStack health"
    echo "  reset                Reset LocalStack data (recreate container)"
    echo "  services             List available LocalStack services"
    echo "  test                 Test LocalStack connectivity"
    echo "  ui                   Open LocalStack Web UI (if available)"
    echo ""
    echo "Examples:"
    echo "  $0 start             # Start LocalStack"
    echo "  $0 logs              # Watch LocalStack logs"
    echo "  $0 health            # Check if LocalStack is responding"
    echo "  $0 services          # Show available AWS services"
}

# Change to the script directory
cd "$(dirname "$0")/.."

case "${1:-help}" in
    start)
        log "🚀 Starting LocalStack..."
        docker-compose up -d localstack
        sleep 5
        
        # Check if container is running
        if docker-compose ps localstack | grep -q "Up"; then
            success "✅ LocalStack started successfully"
            log "   - Main endpoint: http://localhost:4566"
            log "   - Web UI: http://localhost:4571 (if available)"
            log "   - Services: cognito-idp, s3, apigateway, lambda, logs, iam"
            log "   - Status: $(docker-compose ps localstack --format 'table {{.Status}}')"
        else
            error "❌ Failed to start LocalStack"
        fi
        ;;
        
    stop)
        log "🛑 Stopping LocalStack..."
        docker-compose stop localstack
        success "✅ LocalStack stopped"
        ;;
        
    restart)
        log "🔄 Restarting LocalStack..."
        docker-compose restart localstack
        sleep 5
        
        # Check if container is running
        if docker-compose ps localstack | grep -q "Up"; then
            success "✅ LocalStack restarted successfully"
            log "   - Main endpoint: http://localhost:4566"
            log "   - Web UI: http://localhost:4571"
        else
            warning "⚠️  LocalStack may not be ready yet. Check logs with: $0 logs"
        fi
        ;;
        
    status)
        log "📊 LocalStack container status:"
        docker-compose ps localstack
        echo ""
        
        # Check if container is running
        if docker-compose ps localstack | grep -q "Up"; then
            success "✅ Container is running"
            
            # Test main endpoint
            if curl -s http://localhost:4566 > /dev/null 2>&1; then
                success "✅ Main endpoint is accessible on http://localhost:4566"
            else
                warning "⚠️  Main endpoint not accessible on http://localhost:4566"
            fi
            
            # Test web UI endpoint
            if curl -s http://localhost:4571 > /dev/null 2>&1; then
                success "✅ Web UI is accessible on http://localhost:4571"
            else
                log "💡 Web UI not accessible on http://localhost:4571 (may not be enabled)"
            fi
        else
            warning "⚠️  Container is not running"
        fi
        ;;
        
    logs)
        log "📋 Showing LocalStack logs (Ctrl+C to exit)..."
        docker-compose logs -f localstack
        ;;
        
    shell)
        log "🐚 Accessing LocalStack container shell..."
        docker-compose exec localstack bash
        ;;
        
    health)
        log "🏥 Checking LocalStack health..."
        
        # Check container status
        if ! docker-compose ps localstack | grep -q "Up"; then
            error "❌ LocalStack container is not running"
        fi
        
        # Check main endpoint
        if curl -s http://localhost:4566 > /dev/null 2>&1; then
            success "✅ LocalStack is responding on http://localhost:4566"
        else
            error "❌ LocalStack is not responding on http://localhost:4566"
        fi
        
        # Check health endpoint
        if curl -s http://localhost:4566/_localstack/health > /dev/null 2>&1; then
            success "✅ Health endpoint is accessible"
            log "📊 Service status:"
            curl -s http://localhost:4566/_localstack/health | python3 -m json.tool 2>/dev/null || \
            curl -s http://localhost:4566/_localstack/health
        else
            warning "⚠️  Health endpoint not accessible"
        fi
        
        # Get container info
        log "📊 Container information:"
        docker-compose ps localstack --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
        ;;
        
    reset)
        log "⚠️  This will delete ALL LocalStack data!"
        read -p "Are you sure? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            log "🗑️  Stopping and removing LocalStack container..."
            docker-compose stop localstack
            docker-compose rm -f localstack
            
            # Remove volume if it exists
            docker volume rm local-development_localstack_data 2>/dev/null || true
            
            log "🚀 Starting fresh LocalStack..."
            docker-compose up -d localstack
            sleep 10
            
            if curl -s http://localhost:4566 > /dev/null 2>&1; then
                success "✅ LocalStack reset completed"
                log "   - Fresh instance running on http://localhost:4566"
                log "   - All AWS services reset"
            else
                error "❌ Failed to start fresh LocalStack instance"
            fi
        else
            log "Reset cancelled"
        fi
        ;;
        
    services)
        log "📋 LocalStack service configuration:"
        echo ""
        log "🔧 Enabled Services (from docker-compose.yml):"
        echo "   - cognito-idp    (User authentication)"
        echo "   - s3             (Object storage)"
        echo "   - apigateway     (API management)"
        echo "   - lambda         (Serverless functions)"
        echo "   - logs           (CloudWatch logs)"
        echo "   - iam            (Identity and access management)"
        echo ""
        
        # Check if LocalStack is running and get actual service status
        if docker-compose ps localstack | grep -q "Up"; then
            if curl -s http://localhost:4566/_localstack/health > /dev/null 2>&1; then
                log "🟢 Active Service Status:"
                curl -s http://localhost:4566/_localstack/health 2>/dev/null | \
                python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    for service, status in data.get('services', {}).items():
        print(f'   - {service}: {status}')
except:
    pass
" || log "   Could not retrieve service status"
            else
                warning "⚠️  LocalStack not responding - cannot get service status"
            fi
        else
            warning "⚠️  LocalStack not running - start it with: $0 start"
        fi
        ;;
        
    test)
        log "🧪 Testing LocalStack connectivity..."
        
        # Test basic connectivity
        if curl -s http://localhost:4566 > /dev/null 2>&1; then
            success "✅ Basic connectivity test passed"
        else
            error "❌ Basic connectivity test failed"
        fi
        
        # Test health endpoint
        if curl -s http://localhost:4566/_localstack/health > /dev/null 2>&1; then
            success "✅ Health endpoint test passed"
        else
            warning "⚠️  Health endpoint test failed"
        fi
        
        # Test with AWS CLI if available
        if command -v aws &> /dev/null; then
            log "🧪 Testing with AWS CLI..."
            
            # Test S3
            if aws s3 ls \
                --endpoint-url http://localhost:4566 \
                --region us-east-1 2>/dev/null; then
                success "✅ S3 service test passed"
            else
                warning "⚠️  S3 service test failed"
            fi
            
            # Test IAM
            if aws iam list-users \
                --endpoint-url http://localhost:4566 \
                --region us-east-1 2>/dev/null; then
                success "✅ IAM service test passed"
            else
                warning "⚠️  IAM service test failed"
            fi
        else
            log "💡 Install AWS CLI for advanced service testing"
        fi
        
        # Show main endpoint response
        log "📨 LocalStack main endpoint response:"
        RESPONSE=$(curl -s http://localhost:4566 2>/dev/null || echo "No response")
        echo "$RESPONSE" | head -3
        ;;
        
    ui)
        log "🌐 Opening LocalStack Web UI..."
        if curl -s http://localhost:4571 > /dev/null 2>&1; then
            if command -v open &> /dev/null; then
                open http://localhost:4571
                success "✅ LocalStack Web UI opened in browser"
            elif command -v xdg-open &> /dev/null; then
                xdg-open http://localhost:4571
                success "✅ LocalStack Web UI opened in browser"
            else
                success "📱 LocalStack Web UI available at: http://localhost:4571"
            fi
        else
            warning "⚠️  LocalStack Web UI is not accessible on http://localhost:4571"
            log "💡 The Web UI may not be enabled in this LocalStack version"
            log "💡 Main endpoint available at: http://localhost:4566"
        fi
        ;;
        
    help|--help|-h)
        print_usage
        ;;
        
    *)
        error "Unknown command: $1"
        ;;
esac