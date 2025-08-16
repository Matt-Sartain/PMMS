const AWS = require('aws-sdk');

class DynamoDBService {
  constructor() {
    // Configure AWS SDK for local development
    AWS.config.update({
      region: process.env.AWS_REGION || 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
      endpoint: process.env.DYNAMODB_ENDPOINT || 'http://dynamodb-local:8000'
    });

    this.dynamodb = new AWS.DynamoDB.DocumentClient();
    this.tableName = process.env.TABLE_NAME || 'pm-app-local';
  }

  // Get item by primary key
  async get(pk, sk) {
    try {
      const params = {
        TableName: this.tableName,
        Key: { pk, sk }
      };

      const result = await this.dynamodb.get(params).promise();
      return result.Item;
    } catch (error) {
      console.error('DynamoDB get error:', error);
      throw error;
    }
  }

  // Put item
  async put(item) {
    try {
      const params = {
        TableName: this.tableName,
        Item: {
          ...item,
          createdAt: item.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      };

      await this.dynamodb.put(params).promise();
      return params.Item;
    } catch (error) {
      console.error('DynamoDB put error:', error);
      throw error;
    }
  }

  // Update item
  async update(pk, sk, updateExpression, expressionAttributeValues, expressionAttributeNames = {}) {
    try {
      const params = {
        TableName: this.tableName,
        Key: { pk, sk },
        UpdateExpression: updateExpression,
        ExpressionAttributeValues: {
          ...expressionAttributeValues,
          ':updatedAt': new Date().toISOString()
        },
        ExpressionAttributeNames: expressionAttributeNames,
        ReturnValues: 'ALL_NEW'
      };

      // Add updatedAt to the update expression if not already present
      if (!updateExpression.includes('updatedAt')) {
        params.UpdateExpression += ', updatedAt = :updatedAt';
      }

      const result = await this.dynamodb.update(params).promise();
      return result.Attributes;
    } catch (error) {
      console.error('DynamoDB update error:', error);
      throw error;
    }
  }

  // Delete item
  async delete(pk, sk) {
    try {
      const params = {
        TableName: this.tableName,
        Key: { pk, sk },
        ReturnValues: 'ALL_OLD'
      };

      const result = await this.dynamodb.delete(params).promise();
      return result.Attributes;
    } catch (error) {
      console.error('DynamoDB delete error:', error);
      throw error;
    }
  }

  // Query
  async query(params) {
    try {
      const queryParams = {
        TableName: this.tableName,
        ...params
      };

      const result = await this.dynamodb.query(queryParams).promise();
      return result;
    } catch (error) {
      console.error('DynamoDB query error:', error);
      throw error;
    }
  }

  // Scan
  async scan(params = {}) {
    try {
      const scanParams = {
        TableName: this.tableName,
        ...params
      };

      const result = await this.dynamodb.scan(scanParams).promise();
      return result;
    } catch (error) {
      console.error('DynamoDB scan error:', error);
      throw error;
    }
  }

  // Batch write
  async batchWrite(items) {
    try {
      const batchSize = 25; // DynamoDB batch limit
      const batches = [];

      for (let i = 0; i < items.length; i += batchSize) {
        batches.push(items.slice(i, i + batchSize));
      }

      const results = [];
      for (const batch of batches) {
        const requestItems = {};
        requestItems[this.tableName] = batch;

        const params = { RequestItems: requestItems };
        const result = await this.dynamodb.batchWrite(params).promise();
        results.push(result);
      }

      return results;
    } catch (error) {
      console.error('DynamoDB batch write error:', error);
      throw error;
    }
  }

  // Get all items for a tenant (with pagination)
  async getTenantData(tenantId, lastEvaluatedKey = null, limit = 50) {
    try {
      const params = {
        TableName: this.tableName,
        KeyConditionExpression: 'pk = :tenantPrefix',
        ExpressionAttributeValues: {
          ':tenantPrefix': `TENANT#${tenantId}`
        },
        Limit: limit
      };

      if (lastEvaluatedKey) {
        params.ExclusiveStartKey = lastEvaluatedKey;
      }

      const result = await this.dynamodb.query(params).promise();
      return result;
    } catch (error) {
      console.error('DynamoDB get tenant data error:', error);
      throw error;
    }
  }

  // Search by entity type within a tenant
  async getEntitiesByType(tenantId, entityType, lastEvaluatedKey = null, limit = 50) {
    try {
      const params = {
        TableName: this.tableName,
        FilterExpression: 'entity = :entityType AND begins_with(pk, :tenantPrefix)',
        ExpressionAttributeValues: {
          ':entityType': entityType,
          ':tenantPrefix': `TENANT#${tenantId}`
        },
        Limit: limit
      };

      if (lastEvaluatedKey) {
        params.ExclusiveStartKey = lastEvaluatedKey;
      }

      const result = await this.dynamodb.scan(params).promise();
      return result;
    } catch (error) {
      console.error('DynamoDB get entities by type error:', error);
      throw error;
    }
  }

  // Helper method to build condition expressions
  buildUpdateExpression(updates) {
    const updateExpressions = [];
    const expressionAttributeValues = {};
    const expressionAttributeNames = {};

    Object.entries(updates).forEach(([key, value], index) => {
      const placeholder = `:val${index}`;
      updateExpressions.push(`#${key} = ${placeholder}`);
      expressionAttributeValues[placeholder] = value;
      expressionAttributeNames[`#${key}`] = key;
    });

    return {
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeValues: expressionAttributeValues,
      ExpressionAttributeNames: expressionAttributeNames
    };
  }
}

module.exports = { DynamoDBService };