const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// Configure AWS SDK for local development
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://dynamodb-local:8000'
});

const dynamodb = new AWS.DynamoDB.DocumentClient();
const tableName = process.env.TABLE_NAME || 'pm-app-local';

// Sample data for local development
const sampleData = [
  // Tenant 1 - BlueSky Property Management
  {
    pk: 'TENANT#tenant-001#META',
    sk: 'TENANT#tenant-001',
    entity: 'TENANT',
    tenantId: 'tenant-001',
    name: 'BlueSky Property Management',
    plan: 'PRO',
    status: 'ACTIVE',
    settings: {
      timeZone: 'America/Halifax',
      currency: 'CAD',
      dateFormat: 'YYYY-MM-DD'
    },
    createdAt: '2025-08-01T12:00:00Z',
    updatedAt: '2025-08-01T12:00:00Z'
  },

  // Tenant 1 Users
  {
    pk: 'TENANT#tenant-001#USER#user-1001',
    sk: 'USER#user-1001',
    entity: 'USER',
    tenantId: 'tenant-001',
    userId: 'user-1001',
    role: 'LANDLORD',
    name: 'Ava Landlord',
    email: 'ava@bluesky.local',
    phone: '+19025550111',
    status: 'ACTIVE',
    createdAt: '2025-08-01T12:00:00Z',
    updatedAt: '2025-08-01T12:00:00Z',
    gsi1pk: 'EMAIL#ava@bluesky.local',
    gsi1sk: 'TENANT#tenant-001#USER#user-1001'
  },
  {
    pk: 'TENANT#tenant-001#USER#user-1002',
    sk: 'USER#user-1002',
    entity: 'USER',
    tenantId: 'tenant-001',
    userId: 'user-1002',
    role: 'TENANT',
    name: 'Ben Tenant',
    email: 'ben.tenant@local.com',
    phone: '+19025550112',
    status: 'ACTIVE',
    createdAt: '2025-08-01T12:05:00Z',
    updatedAt: '2025-08-01T12:05:00Z',
    gsi1pk: 'EMAIL#ben.tenant@local.com',
    gsi1sk: 'TENANT#tenant-001#USER#user-1002'
  },
  {
    pk: 'TENANT#tenant-001#USER#user-1003',
    sk: 'USER#user-1003',
    entity: 'USER',
    tenantId: 'tenant-001',
    userId: 'user-1003',
    role: 'WORKER',
    name: 'Casey Worker',
    email: 'casey@maint.local',
    phone: '+19025550113',
    status: 'ACTIVE',
    createdAt: '2025-08-01T12:05:00Z',
    updatedAt: '2025-08-01T12:05:00Z',
    gsi1pk: 'EMAIL#casey@maint.local',
    gsi1sk: 'TENANT#tenant-001#USER#user-1003'
  },

  // Properties
  {
    pk: 'TENANT#tenant-001#LANDLORD#user-1001',
    sk: 'PROPERTY#prop-2001',
    entity: 'PROPERTY',
    tenantId: 'tenant-001',
    propertyId: 'prop-2001',
    landlordId: 'user-1001',
    name: 'Harbour View Apartments',
    address: {
      line1: '123 Harbour St',
      city: 'Halifax',
      province: 'NS',
      postal: 'B3J 2K9',
      country: 'Canada'
    },
    metadata: {
      units: 6,
      yearBuilt: 1998,
      type: 'APARTMENT',
      parking: true,
      laundry: true
    },
    createdAt: '2025-08-01T10:00:00Z',
    updatedAt: '2025-08-01T10:00:00Z'
  },

  // Units
  {
    pk: 'TENANT#tenant-001#PROPERTY#prop-2001',
    sk: 'UNIT#unit-3001',
    entity: 'UNIT',
    tenantId: 'tenant-001',
    unitId: 'unit-3001',
    propertyId: 'prop-2001',
    label: 'Unit 2B',
    bedrooms: 2,
    bathrooms: 1,
    areaSqFt: 820,
    rent: 2100,
    status: 'OCCUPIED',
    features: ['balcony', 'dishwasher', 'air-conditioning'],
    createdAt: '2025-07-15T14:00:00Z',
    updatedAt: '2025-07-15T14:00:00Z'
  },
  {
    pk: 'TENANT#tenant-001#PROPERTY#prop-2001',
    sk: 'UNIT#unit-3002',
    entity: 'UNIT',
    tenantId: 'tenant-001',
    unitId: 'unit-3002',
    propertyId: 'prop-2001',
    label: 'Unit 1A',
    bedrooms: 1,
    bathrooms: 1,
    areaSqFt: 650,
    rent: 1800,
    status: 'VACANT',
    features: ['dishwasher'],
    createdAt: '2025-07-15T14:00:00Z',
    updatedAt: '2025-08-10T10:00:00Z'
  },

  // Leases
  {
    pk: 'TENANT#tenant-001#UNIT#unit-3001',
    sk: 'LEASE#lease-4001#STATUS#ACTIVE',
    entity: 'LEASE',
    tenantId: 'tenant-001',
    leaseId: 'lease-4001',
    unitId: 'unit-3001',
    propertyId: 'prop-2001',
    tenantUserId: 'user-1002',
    startDate: '2025-07-01',
    endDate: '2026-06-30',
    rent: {
      amount: 2100,
      currency: 'CAD',
      frequency: 'MONTHLY',
      dueDay: 1
    },
    deposit: 2100,
    status: 'ACTIVE',
    createdAt: '2025-06-15T09:00:00Z',
    updatedAt: '2025-07-01T00:00:00Z',
    gsi3pk: 'LEASE#lease-4001',
    gsi3sk: 'LEASESPAN#2025-07-01'
  },

  // Lease pointer for tenant
  {
    pk: 'TENANT#tenant-001#USER#user-1002',
    sk: 'LEASE#lease-4001',
    entity: 'LEASE_POINTER',
    tenantId: 'tenant-001',
    leaseId: 'lease-4001',
    unitId: 'unit-3001',
    propertyId: 'prop-2001',
    status: 'ACTIVE'
  },

  // Work Orders
  {
    pk: 'TENANT#tenant-001#PROPERTY#prop-2001',
    sk: 'WORKORDER#wo-5001#CREATED#2025-08-02T09:12:33Z',
    entity: 'WORKORDER',
    tenantId: 'tenant-001',
    workOrderId: 'wo-5001',
    unitId: 'unit-3001',
    propertyId: 'prop-2001',
    reportedBy: 'user-1002',
    assignedTo: 'user-1003',
    summary: 'Leaking kitchen faucet',
    description: 'The kitchen faucet has been dripping for 3 days. Water is pooling under the sink.',
    priority: 'MEDIUM',
    category: 'PLUMBING',
    status: 'OPEN',
    estimatedCost: 150,
    createdAt: '2025-08-02T09:12:33Z',
    updatedAt: '2025-08-02T09:12:33Z',
    gsi2pk: 'WORKORDER#tenant-001#STATUS#OPEN',
    gsi2sk: 'UPDATED#2025-08-02T09:12:33Z#WORKORDER#wo-5001'
  },

  // Work order pointer for worker
  {
    pk: 'TENANT#tenant-001#WORKER#user-1003',
    sk: 'WORKORDER#wo-5001#STATUS#OPEN',
    entity: 'WORKORDER_POINTER',
    tenantId: 'tenant-001',
    workOrderId: 'wo-5001',
    status: 'OPEN',
    assignedAt: '2025-08-02T09:15:00Z',
    gsi2pk: 'WORKER#user-1003',
    gsi2sk: 'UPDATED#2025-08-02T09:12:33Z#WORKORDER#wo-5001'
  },

  // Payments
  {
    pk: 'TENANT#tenant-001#LEASE#lease-4001',
    sk: 'PAYMENT#pay-8001#PAIDAT#2025-08-01',
    entity: 'PAYMENT',
    tenantId: 'tenant-001',
    paymentId: 'pay-8001',
    leaseId: 'lease-4001',
    amount: 2100,
    currency: 'CAD',
    type: 'RENT',
    method: 'BANK_TRANSFER',
    status: 'SETTLED',
    paidAt: '2025-08-01T10:30:00Z',
    processedAt: '2025-08-01T10:35:00Z',
    reference: 'BT-20250801-001',
    gsi3pk: 'LEASE#lease-4001',
    gsi3sk: 'PAIDAT#2025-08-01#PAYMENT#pay-8001'
  },

  // Payment ledger entry
  {
    pk: 'TENANT#tenant-001#LEDGER',
    sk: 'PAYMENT#2025-08-01#pay-8001',
    entity: 'PAYMENT_POINTER',
    tenantId: 'tenant-001',
    paymentId: 'pay-8001',
    leaseId: 'lease-4001',
    amount: 2100,
    type: 'RENT',
    date: '2025-08-01',
    gsi3pk: 'TENANT#tenant-001#PAYMENT',
    gsi3sk: 'PAIDAT#2025-08-01#PAYMENT#pay-8001'
  },

  // Message threads
  {
    pk: 'TENANT#tenant-001#THREAD#thr-6001',
    sk: 'THREAD#thr-6001',
    entity: 'THREAD',
    tenantId: 'tenant-001',
    threadId: 'thr-6001',
    subject: 'Maintenance Request Follow-up',
    participants: ['user-1002', 'user-1001', 'user-1003'],
    relatedEntity: {
      type: 'WORKORDER',
      id: 'wo-5001'
    },
    status: 'ACTIVE',
    createdAt: '2025-08-02T09:30:00Z',
    updatedAt: '2025-08-02T14:22:15Z'
  },

  // Messages
  {
    pk: 'TENANT#tenant-001#THREAD#thr-6001',
    sk: 'MESSAGE#2025-08-02T09:31:22Z#msg-7001',
    entity: 'MESSAGE',
    tenantId: 'tenant-001',
    threadId: 'thr-6001',
    messageId: 'msg-7001',
    senderId: 'user-1002',
    text: 'Hi, I submitted a work order for the kitchen faucet. Can someone check this today?',
    timestamp: '2025-08-02T09:31:22Z',
    edited: false
  },
  {
    pk: 'TENANT#tenant-001#THREAD#thr-6001',
    sk: 'MESSAGE#2025-08-02T14:22:15Z#msg-7002',
    entity: 'MESSAGE',
    tenantId: 'tenant-001',
    threadId: 'thr-6001',
    messageId: 'msg-7002',
    senderId: 'user-1003',
    text: 'I can take a look this afternoon around 3 PM. Will that work for you?',
    timestamp: '2025-08-02T14:22:15Z',
    edited: false
  },

  // Tenant 2 - Harbour Homes (minimal data)
  {
    pk: 'TENANT#tenant-002#META',
    sk: 'TENANT#tenant-002',
    entity: 'TENANT',
    tenantId: 'tenant-002',
    name: 'Harbour Homes',
    plan: 'STARTER',
    status: 'ACTIVE',
    settings: {
      timeZone: 'America/Halifax',
      currency: 'CAD',
      dateFormat: 'MM/DD/YYYY'
    },
    createdAt: '2025-08-03T10:00:00Z',
    updatedAt: '2025-08-03T10:00:00Z'
  },
  {
    pk: 'TENANT#tenant-002#USER#user-2101',
    sk: 'USER#user-2101',
    entity: 'USER',
    tenantId: 'tenant-002',
    userId: 'user-2101',
    role: 'LANDLORD',
    name: 'Hannah Landlord',
    email: 'hannah@harbour.local',
    phone: '+19025550201',
    status: 'ACTIVE',
    createdAt: '2025-08-03T10:00:00Z',
    updatedAt: '2025-08-03T10:00:00Z',
    gsi1pk: 'EMAIL#hannah@harbour.local',
    gsi1sk: 'TENANT#tenant-002#USER#user-2101'
  }
];

async function seedData() {
  try {
    console.log('🌱 Seeding sample data...');
    
    // Clear existing data first
    console.log('🧹 Clearing existing data...');
    await clearExistingData();
    
    // Batch write items
    const batchSize = 25; // DynamoDB batch limit
    const batches = [];
    
    for (let i = 0; i < sampleData.length; i += batchSize) {
      batches.push(sampleData.slice(i, i + batchSize));
    }
    
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      const requestItems = {};
      requestItems[tableName] = batch.map(item => ({
        PutRequest: { Item: item }
      }));
      
      console.log(`📝 Writing batch ${i + 1}/${batches.length} (${batch.length} items)...`);
      
      await dynamodb.batchWrite({
        RequestItems: requestItems
      }).promise();
    }
    
    console.log('✅ Sample data seeded successfully!');
    
    // Verify data
    await verifySeededData();
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  }
}

async function clearExistingData() {
  try {
    // Scan for existing items and delete them
    const scanResult = await dynamodb.scan({
      TableName: tableName,
      ProjectionExpression: 'pk, sk'
    }).promise();
    
    if (scanResult.Items.length === 0) {
      console.log('📭 No existing data to clear');
      return;
    }
    
    const deleteRequests = scanResult.Items.map(item => ({
      DeleteRequest: {
        Key: {
          pk: item.pk,
          sk: item.sk
        }
      }
    }));
    
    // Process deletes in batches
    const batchSize = 25;
    for (let i = 0; i < deleteRequests.length; i += batchSize) {
      const batch = deleteRequests.slice(i, i + batchSize);
      const requestItems = {};
      requestItems[tableName] = batch;
      
      await dynamodb.batchWrite({
        RequestItems: requestItems
      }).promise();
    }
    
    console.log(`🗑️ Cleared ${scanResult.Items.length} existing items`);
  } catch (error) {
    console.error('❌ Error clearing existing data:', error);
    throw error;
  }
}

async function verifySeededData() {
  try {
    console.log('🔍 Verifying seeded data...');
    
    // Count items by entity type
    const entityCounts = {};
    
    const scanResult = await dynamodb.scan({
      TableName: tableName,
      ProjectionExpression: 'entity'
    }).promise();
    
    scanResult.Items.forEach(item => {
      const entity = item.entity || 'UNKNOWN';
      entityCounts[entity] = (entityCounts[entity] || 0) + 1;
    });
    
    console.log('📊 Data verification results:');
    Object.entries(entityCounts).forEach(([entity, count]) => {
      console.log(`   ${entity}: ${count} items`);
    });
    
    console.log(`📈 Total items: ${scanResult.Items.length}`);
    
    // Test a few key queries
    console.log('🧪 Testing key access patterns...');
    
    // Test email lookup
    const emailTest = await dynamodb.query({
      TableName: tableName,
      IndexName: 'GSI1',
      KeyConditionExpression: 'gsi1pk = :email',
      ExpressionAttributeValues: {
        ':email': 'EMAIL#ava@bluesky.local'
      }
    }).promise();
    console.log(`   Email lookup test: ${emailTest.Items.length} items found`);
    
    // Test work order status query
    const workOrderTest = await dynamodb.query({
      TableName: tableName,
      IndexName: 'GSI2',
      KeyConditionExpression: 'gsi2pk = :status',
      ExpressionAttributeValues: {
        ':status': 'WORKORDER#tenant-001#STATUS#OPEN'
      }
    }).promise();
    console.log(`   Work order status test: ${workOrderTest.Items.length} items found`);
    
    console.log('✅ Data verification completed successfully!');
    
  } catch (error) {
    console.error('❌ Error verifying data:', error);
    throw error;
  }
}

// Run the seeding process
seedData()
  .then(() => {
    console.log('🎉 Database seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Database seeding failed:', error.message);
    process.exit(1);
  });