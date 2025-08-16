#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_usage() {
    echo "Usage: $0"
    echo "Reset the local DynamoDB database with fresh sample data"
    echo ""
    echo "This will:"
    echo "  1. Stop the db-init container if running"
    echo "  2. Remove existing DynamoDB data"
    echo "  3. Recreate tables"
    echo "  4. Reseed with sample data"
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

# Change to the script directory
cd "$(dirname "$0")/.."

log "Resetting local DynamoDB database"

# Check if Docker is running
if ! docker info &> /dev/null; then
    error "Docker is not running. Please start Docker first."
fi

# Check if DynamoDB is running
if ! docker-compose ps dynamodb-local | grep "Up" &> /dev/null; then
    error "DynamoDB Local is not running. Please start it first with: ./scripts/start.sh"
fi

warning "⚠️  This will delete all existing data in the local database!"
echo ""
read -p "Are you sure you want to reset the database? (yes/no): " -r
if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    log "Operation cancelled"
    exit 0
fi

# Stop any running db-init container
log "Stopping existing db-init container..."
docker-compose stop db-init 2>/dev/null || true
docker-compose rm -f db-init 2>/dev/null || true

# Run database reset
log "Running database reset..."
docker-compose run --rm db-init npm run reset-db

success "✅ Database reset completed successfully!"

echo ""
log "📊 Sample data has been loaded with the following test accounts:"
echo ""
echo "🏢 Tenant 1 - BlueSky Property Management:"
echo "   👤 Landlord: ava@bluesky.local / password123"
echo "   🏠 Tenant:   ben.tenant@local.com / password123"
echo "   🔧 Worker:   casey@maint.local / password123"
echo ""
echo "🏢 Tenant 2 - Harbour Homes:"
echo "   👤 Landlord: hannah@harbour.local / password123"
echo ""
log "🌐 You can now access the application at: http://localhost:3000"
log "📊 View database contents at: http://localhost:8001"
echo ""