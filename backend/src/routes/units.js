const express = require('express');
const { DynamoDBService } = require('../services/dynamodb');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
const dynamoDb = new DynamoDBService();

router.use(protect);

/**
 * @route   GET /api/v1/units
 * @desc    Get all units for a property or tenant
 * @access  Private
 */
router.get('/', async (req, res, next) => {
  try {
    const { tenantId } = req.user;
    const { propertyId } = req.query;
    
    if (propertyId) {
      // Get units for specific property
      const result = await dynamoDb.query({
        KeyConditionExpression: 'pk = :pk AND begins_with(sk, :sk)',
        ExpressionAttributeValues: {
          ':pk': `TENANT#${tenantId}#PROPERTY#${propertyId}`,
          ':sk': 'UNIT#'
        }
      });

      res.json({
        success: true,
        data: result.Items,
        meta: {
          count: result.Items.length,
          propertyId
        }
      });
    } else {
      // Get all units in tenant
      const result = await dynamoDb.getEntitiesByType(tenantId, 'UNIT');

      res.json({
        success: true,
        data: result.Items,
        meta: {
          count: result.Items.length
        }
      });
    }

  } catch (error) {
    next(error);
  }
});

module.exports = router;