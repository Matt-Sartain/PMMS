FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Wait for DynamoDB to be ready, then create tables and seed data
CMD ["sh", "-c", "npm run wait-for-db && npm run create-tables && npm run seed-data"]