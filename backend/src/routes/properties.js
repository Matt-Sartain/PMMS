const express = require('express');
const { DynamoDBService } = require('../services/dynamodb');
const { protect, authorize, checkTenantAccess } = require('../middleware/authMiddleware');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const dynamoDb = new DynamoDBService();

// Apply authentication to all routes
router.use(protect);

/**
 * @route   GET /api/v1/properties
 * @desc    Get all properties for the authenticated user's tenant
 * @access  Private
 */
router.get('/', async (req, res, next) => {
  try {
    const { tenantId, role, userId } = req.user;
    
    let keyCondition;
    let keyValues;

    if (role === 'LANDLORD') {
      // Landlords see their own properties
      keyCondition = 'pk = :pk AND begins_with(sk, :sk)';
      keyValues = {
        ':pk': `TENANT#${tenantId}#LANDLORD#${userId}`,
        ':sk': 'PROPERTY#'
      };
    } else {
      // Other roles see all properties in the tenant
      return res.status(403).json({
        success: false,
        error: { message: 'Only landlords can view properties' }
      });
    }

    const result = await dynamoDb.query({
      KeyConditionExpression: keyCondition,
      ExpressionAttributeValues: keyValues
    });

    res.json({
      success: true,
      data: result.Items,
      meta: {
        count: result.Items.length
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/v1/properties/:propertyId
 * @desc    Get a specific property
 * @access  Private
 */
router.get('/:propertyId', async (req, res, next) => {
  try {
    const { tenantId, role, userId } = req.user;
    const { propertyId } = req.params;

    if (role !== 'LANDLORD') {
      return res.status(403).json({
        success: false,
        error: { message: 'Only landlords can view property details' }
      });
    }

    const property = await dynamoDb.get(
      `TENANT#${tenantId}#LANDLORD#${userId}`,
      `PROPERTY#${propertyId}`
    );

    if (!property) {
      return res.status(404).json({
        success: false,
        error: { message: 'Property not found' }
      });
    }

    // Get units for this property
    const unitsResult = await dynamoDb.query({
      KeyConditionExpression: 'pk = :pk AND begins_with(sk, :sk)',
      ExpressionAttributeValues: {
        ':pk': `TENANT#${tenantId}#PROPERTY#${propertyId}`,
        ':sk': 'UNIT#'
      }
    });

    res.json({
      success: true,
      data: {
        ...property,
        units: unitsResult.Items
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/properties
 * @desc    Create a new property
 * @access  Private (Landlord only)
 */
router.post('/', authorize('LANDLORD'), async (req, res, next) => {
  try {
    const { tenantId, userId } = req.user;
    const propertyId = `prop-${uuidv4().substring(0, 8)}`;

    const {
      name,
      address,
      metadata = {}
    } = req.body;

    if (!name || !address) {
      return res.status(400).json({
        success: false,
        error: { message: 'Name and address are required' }
      });
    }

    const property = {
      pk: `TENANT#${tenantId}#LANDLORD#${userId}`,
      sk: `PROPERTY#${propertyId}`,
      entity: 'PROPERTY',
      tenantId,
      propertyId,
      landlordId: userId,
      name,
      address,
      metadata,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const savedProperty = await dynamoDb.put(property);

    res.status(201).json({
      success: true,
      data: savedProperty
    });

  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/v1/properties/:propertyId
 * @desc    Update a property
 * @access  Private (Landlord only)
 */
router.put('/:propertyId', authorize('LANDLORD'), async (req, res, next) => {
  try {
    const { tenantId, userId } = req.user;
    const { propertyId } = req.params;

    const updates = req.body;
    delete updates.propertyId; // Don't allow changing ID
    delete updates.tenantId; // Don't allow changing tenant
    delete updates.landlordId; // Don't allow changing landlord

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'No valid updates provided' }
      });
    }

    const { UpdateExpression, ExpressionAttributeValues, ExpressionAttributeNames } = 
      dynamoDb.buildUpdateExpression(updates);

    const updatedProperty = await dynamoDb.update(
      `TENANT#${tenantId}#LANDLORD#${userId}`,
      `PROPERTY#${propertyId}`,
      UpdateExpression,
      ExpressionAttributeValues,
      ExpressionAttributeNames
    );

    res.json({
      success: true,
      data: updatedProperty
    });

  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/v1/properties/:propertyId
 * @desc    Delete a property
 * @access  Private (Landlord only)
 */
router.delete('/:propertyId', authorize('LANDLORD'), async (req, res, next) => {
  try {
    const { tenantId, userId } = req.user;
    const { propertyId } = req.params;

    // Check if property has units
    const unitsResult = await dynamoDb.query({
      KeyConditionExpression: 'pk = :pk AND begins_with(sk, :sk)',
      ExpressionAttributeValues: {
        ':pk': `TENANT#${tenantId}#PROPERTY#${propertyId}`,
        ':sk': 'UNIT#'
      }
    });

    if (unitsResult.Items.length > 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'Cannot delete property with existing units. Delete units first.' }
      });
    }

    const deletedProperty = await dynamoDb.delete(
      `TENANT#${tenantId}#LANDLORD#${userId}`,
      `PROPERTY#${propertyId}`
    );

    if (!deletedProperty) {
      return res.status(404).json({
        success: false,
        error: { message: 'Property not found' }
      });
    }

    res.json({
      success: true,
      data: { message: 'Property deleted successfully' }
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;