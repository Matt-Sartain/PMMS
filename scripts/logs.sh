#!/bin/bash

set -e

# Colors for output
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
SERVICE=""
FOLLOW=false
TAIL_LINES=100

print_usage() {
    echo "Usage: $0 [OPTIONS] [SERVICE]"
    echo "View logs from the Property Management System services"
    echo ""
    echo "Services:"
    echo "  dynamodb-local    DynamoDB Local database"
    echo "  dynamodb-admin    DynamoDB Admin UI"
    echo "  localstack       LocalStack AWS services"
    echo "  api-server       Backend API server"
    echo "  frontend         React frontend"
    echo "  db-init          Database initialization"
    echo "  redis            Redis cache"
    echo "  nginx            Nginx reverse proxy"
    echo "  mailhog          Email testing service"
    echo "  jaeger           Distributed tracing"
    echo ""
    echo "Options:"
    echo "  -f, --follow         Follow log output (like tail -f)"
    echo "  -t, --tail LINES     Number of lines to show (default: 100)"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                   # Show logs from all services"
    echo "  $0 api-server        # Show logs from API server only"
    echo "  $0 -f frontend       # Follow frontend logs"
    echo "  $0 -t 50 api-server  # Show last 50 lines from API server"
}

log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -f|--follow)
            FOLLOW=true
            shift
            ;;
        -t|--tail)
            TAIL_LINES="$2"
            shift 2
            ;;
        -h|--help)
            print_usage
            exit 0
            ;;
        -*)
            echo "Unknown option: $1"
            print_usage
            exit 1
            ;;
        *)
            SERVICE="$1"
            shift
            ;;
    esac
done

# Change to the script directory
cd "$(dirname "$0")/.."

# Build docker-compose logs command
LOGS_CMD="docker-compose logs --tail=$TAIL_LINES"

if [[ "$FOLLOW" == true ]]; then
    LOGS_CMD="$LOGS_CMD -f"
fi

if [[ -n "$SERVICE" ]]; then
    LOGS_CMD="$LOGS_CMD $SERVICE"
    log "Showing logs for service: $SERVICE"
else
    log "Showing logs for all services"
fi

if [[ "$FOLLOW" == true ]]; then
    log "Following logs (press Ctrl+C to stop)..."
else
    log "Showing last $TAIL_LINES lines..."
fi

echo ""

# Execute the logs command
eval $LOGS_CMD