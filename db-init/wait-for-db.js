const AWS = require('aws-sdk');

// Configure AWS SDK for local development
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://dynamodb-local:8000'
});

const dynamodb = new AWS.DynamoDB();

async function waitForDatabase(maxRetries = 30, retryInterval = 2000) {
  console.log('Waiting for DynamoDB Local to be ready...');
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      await dynamodb.listTables().promise();
      console.log('✅ DynamoDB Local is ready!');
      return true;
    } catch (error) {
      console.log(`⏳ Attempt ${i + 1}/${maxRetries}: DynamoDB not ready yet, retrying in ${retryInterval/1000}s...`);
      await new Promise(resolve => setTimeout(resolve, retryInterval));
    }
  }
  
  throw new Error('❌ DynamoDB Local did not become ready within the timeout period');
}

// Run the wait function
waitForDatabase()
  .then(() => {
    console.log('Database connection established successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to connect to database:', error.message);
    process.exit(1);
  });