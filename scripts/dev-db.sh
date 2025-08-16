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
    echo "DynamoDB Local development commands"
    echo ""
    echo "Commands:"
    echo "  start                Start DynamoDB Local and Admin UI"
    echo "  stop                 Stop DynamoDB Local containers"
    echo "  restart              Restart DynamoDB Local containers"
    echo "  status               Check DynamoDB Local container status"
    echo "  logs                 Show DynamoDB Local logs in real-time"
    echo "  admin-logs           Show DynamoDB Admin UI logs"
    echo "  shell                Access DynamoDB Local container shell"
    echo "  reset                Reset DynamoDB data (removes all tables and data)"
    echo "  init                 Initialize tables and seed data"
    echo "  list-tables          List all DynamoDB tables"
    echo "  health               Check DynamoDB Local health"
    echo "  admin                Open DynamoDB Admin UI in browser"
    echo ""
    echo "Examples:"
    echo "  $0 start             # Start DynamoDB Local"
    echo "  $0 logs              # Watch DynamoDB logs"
    echo "  $0 admin             # Open admin UI"
    echo "  $0 reset             # Reset all data and reinitialize"
}

# Change to the script directory
cd "$(dirname "$0")/.."

case "${1:-help}" in
    start)
        log "🚀 Starting DynamoDB Local and Admin UI..."
        docker-compose up -d dynamodb-local dynamodb-admin
        sleep 3
        
        # Check if containers are running
        if docker-compose ps dynamodb-local | grep -q "Up"; then
            success "✅ DynamoDB Local started - http://localhost:8000"
        else
            error "❌ Failed to start DynamoDB Local"
        fi
        
        if docker-compose ps dynamodb-admin | grep -q "Up"; then
            success "✅ DynamoDB Admin UI started - http://localhost:8001"
        else
            warning "⚠️  DynamoDB Admin UI may not be ready yet"
        fi
        
        log "🔧 Initializing tables..."
        sleep 2
        docker-compose up --no-deps db-init
        ;;
        
    stop)
        log "🛑 Stopping DynamoDB Local containers..."
        docker-compose stop dynamodb-local dynamodb-admin
        success "✅ DynamoDB Local containers stopped"
        ;;
        
    restart)
        log "🔄 Restarting DynamoDB Local containers..."
        docker-compose restart dynamodb-local dynamodb-admin
        sleep 3
        
        # Check if containers are running
        if docker-compose ps dynamodb-local | grep -q "Up" && docker-compose ps dynamodb-admin | grep -q "Up"; then
            success "✅ DynamoDB Local containers restarted"
            success "   - DynamoDB Local: http://localhost:8000"
            success "   - Admin UI: http://localhost:8001"
        else
            warning "⚠️  Some containers may not be ready yet. Check logs with: $0 logs"
        fi
        ;;
        
    status)
        log "📊 DynamoDB Local container status:"
        docker-compose ps dynamodb-local dynamodb-admin
        echo ""
        
        log "DynamoDB Local health check:"
        if curl -s http://localhost:8000 > /dev/null 2>&1; then
            success "✅ DynamoDB Local is accessible on http://localhost:8000"
        else
            error "❌ DynamoDB Local is not accessible on http://localhost:8000"
        fi
        
        log "DynamoDB Admin UI health check:"
        if curl -s http://localhost:8001 > /dev/null 2>&1; then
            success "✅ DynamoDB Admin UI is accessible on http://localhost:8001"
        else
            error "❌ DynamoDB Admin UI is not accessible on http://localhost:8001"
        fi
        ;;
        
    logs)
        log "📋 Showing DynamoDB Local logs (Ctrl+C to exit)..."
        docker-compose logs -f dynamodb-local
        ;;
        
    admin-logs)
        log "📋 Showing DynamoDB Admin UI logs (Ctrl+C to exit)..."
        docker-compose logs -f dynamodb-admin
        ;;
        
    shell)
        log "🐚 Accessing DynamoDB Local container shell..."
        docker-compose exec dynamodb-local sh
        ;;
        
    reset)
        log "⚠️  This will delete ALL DynamoDB data!"
        read -p "Are you sure? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            log "🗑️  Stopping containers and removing data..."
            docker-compose stop dynamodb-local dynamodb-admin db-init
            docker-compose rm -f dynamodb-local dynamodb-admin db-init
            docker volume rm local-development_dynamodb_data 2>/dev/null || true
            
            log "🚀 Starting fresh DynamoDB Local..."
            docker-compose up -d dynamodb-local dynamodb-admin
            sleep 5
            
            log "🔧 Initializing tables and seed data..."
            docker-compose up --no-deps db-init
            
            success "✅ DynamoDB Local reset completed"
        else
            log "Reset cancelled"
        fi
        ;;
        
    init)
        log "🔧 Initializing tables and seed data..."
        docker-compose up --no-deps db-init
        success "✅ Database initialization completed"
        ;;
        
    list-tables)
        log "📋 Listing DynamoDB tables..."
        if curl -s http://localhost:8000 > /dev/null 2>&1; then
            # Use AWS CLI if available, otherwise show admin UI link
            if command -v aws &> /dev/null; then
                aws dynamodb list-tables \
                    --endpoint-url http://localhost:8000 \
                    --region us-east-1 \
                    --output table 2>/dev/null || \
                success "📱 Tables visible in Admin UI: http://localhost:8001"
            else
                success "📱 View tables in Admin UI: http://localhost:8001"
            fi
        else
            error "❌ DynamoDB Local is not running. Start it with: $0 start"
        fi
        ;;
        
    health)
        log "🏥 Checking DynamoDB Local health..."
        
        # Check DynamoDB Local
        if curl -s http://localhost:8000 > /dev/null 2>&1; then
            success "✅ DynamoDB Local is responding on http://localhost:8000"
        else
            error "❌ DynamoDB Local is not responding on http://localhost:8000"
        fi
        
        # Check Admin UI
        if curl -s http://localhost:8001 > /dev/null 2>&1; then
            success "✅ DynamoDB Admin UI is responding on http://localhost:8001"
        else
            warning "⚠️  DynamoDB Admin UI is not responding on http://localhost:8001"
        fi
        
        # Check if tables exist
        log "🔍 Checking for initialized tables..."
        docker-compose logs db-init | grep -q "Table creation completed" && \
            success "✅ Database tables are initialized" || \
            warning "⚠️  Database tables may not be initialized. Run: $0 init"
        ;;
        
    admin)
        log "🌐 Opening DynamoDB Admin UI..."
        if curl -s http://localhost:8001 > /dev/null 2>&1; then
            if command -v open &> /dev/null; then
                open http://localhost:8001
                success "✅ DynamoDB Admin UI opened in browser"
            elif command -v xdg-open &> /dev/null; then
                xdg-open http://localhost:8001
                success "✅ DynamoDB Admin UI opened in browser"
            else
                success "📱 DynamoDB Admin UI available at: http://localhost:8001"
            fi
        else
            error "❌ DynamoDB Admin UI is not running. Start it with: $0 start"
        fi
        ;;
        
    help|--help|-h)
        print_usage
        ;;
        
    *)
        error "Unknown command: $1"
        ;;
esac