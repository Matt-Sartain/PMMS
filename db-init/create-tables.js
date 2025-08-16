const AWS = require('aws-sdk');

// Configure AWS SDK for local development
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://dynamodb-local:8000'
});

const dynamodb = new AWS.DynamoDB();
const tableName = process.env.TABLE_NAME || 'pm-app-local';

const tableSchema = {
  TableName: tableName,
  KeySchema: [
    { AttributeName: 'pk', KeyType: 'HASH' },  // Partition key
    { AttributeName: 'sk', KeyType: 'RANGE' }  // Sort key
  ],
  AttributeDefinitions: [
    { AttributeName: 'pk', AttributeType: 'S' },
    { AttributeName: 'sk', AttributeType: 'S' },
    { AttributeName: 'gsi1pk', AttributeType: 'S' },
    { AttributeName: 'gsi1sk', AttributeType: 'S' },
    { AttributeName: 'gsi2pk', AttributeType: 'S' },
    { AttributeName: 'gsi2sk', AttributeType: 'S' },
    { AttributeName: 'gsi3pk', AttributeType: 'S' },
    { AttributeName: 'gsi3sk', AttributeType: 'S' }
  ],
  BillingMode: 'PAY_PER_REQUEST',
  GlobalSecondaryIndexes: [
    {
      IndexName: 'GSI1',
      KeySchema: [
        { AttributeName: 'gsi1pk', KeyType: 'HASH' },
        { AttributeName: 'gsi1sk', KeyType: 'RANGE' }
      ],
      Projection: {
        ProjectionType: 'ALL'
      }
    },
    {
      IndexName: 'GSI2',
      KeySchema: [
        { AttributeName: 'gsi2pk', KeyType: 'HASH' },
        { AttributeName: 'gsi2sk', KeyType: 'RANGE' }
      ],
      Projection: {
        ProjectionType: 'ALL'
      }
    },
    {
      IndexName: 'GSI3',
      KeySchema: [
        { AttributeName: 'gsi3pk', KeyType: 'HASH' },
        { AttributeName: 'gsi3sk', KeyType: 'RANGE' }
      ],
      Projection: {
        ProjectionType: 'ALL'
      }
    }
  ]
};

async function createTable() {
  try {
    // Check if table already exists
    try {
      const existingTable = await dynamodb.describeTable({ TableName: tableName }).promise();
      console.log(`✅ Table '${tableName}' already exists`);
      return;
    } catch (error) {
      if (error.code !== 'ResourceNotFoundException') {
        throw error;
      }
    }

    console.log(`🔄 Creating table '${tableName}'...`);
    const result = await dynamodb.createTable(tableSchema).promise();
    
    console.log(`⏳ Waiting for table '${tableName}' to become active...`);
    await dynamodb.waitFor('tableExists', { TableName: tableName }).promise();
    
    console.log(`✅ Table '${tableName}' created successfully!`);
    console.log('Table details:', JSON.stringify(result.TableDescription, null, 2));
    
  } catch (error) {
    console.error('❌ Error creating table:', error);
    throw error;
  }
}

async function createAdditionalTables() {
  // Create additional tables if needed for local testing
  const additionalTables = [
    // Add any additional tables here if needed
  ];

  for (const tableConfig of additionalTables) {
    try {
      console.log(`🔄 Creating additional table '${tableConfig.TableName}'...`);
      await dynamodb.createTable(tableConfig).promise();
      await dynamodb.waitFor('tableExists', { TableName: tableConfig.TableName }).promise();
      console.log(`✅ Additional table '${tableConfig.TableName}' created successfully!`);
    } catch (error) {
      if (error.code === 'ResourceInUseException') {
        console.log(`✅ Additional table '${tableConfig.TableName}' already exists`);
      } else {
        console.error(`❌ Error creating additional table '${tableConfig.TableName}':`, error);
        throw error;
      }
    }
  }
}

async function main() {
  try {
    await createTable();
    await createAdditionalTables();
    console.log('🎉 All tables created successfully!');
    
    // List all tables to confirm
    const tables = await dynamodb.listTables().promise();
    console.log('📋 Available tables:', tables.TableNames);
    
  } catch (error) {
    console.error('❌ Failed to create tables:', error.message);
    process.exit(1);
  }
}

// Run the creation process
main();