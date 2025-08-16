const express = require('express');
const { DynamoDBService } = require('../services/dynamodb');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const dynamoDb = new DynamoDBService();

router.use(protect);

/**
 * @route   GET /api/v1/leases
 * @desc    Get leases based on user role
 * @access  Private
 */
router.get('/', async (req, res, next) => {
  try {
    const { tenantId, role, userId } = req.user;
    
    if (role === 'TENANT') {
      // Tenants see only their own leases
      const result = await dynamoDb.query({
        KeyConditionExpression: 'pk = :pk AND begins_with(sk, :sk)',
        ExpressionAttributeValues: {
          ':pk': `TENANT#${tenantId}#USER#${userId}`,
          ':sk': 'LEASE#'
        }
      });

      res.json({
        success: true,
        data: result.Items,
        meta: {
          count: result.Items.length,
          userRole: role
        }
      });
    } else {
      // Landlords see all leases in their tenant
      const result = await dynamoDb.getEntitiesByType(tenantId, 'LEASE');

      res.json({
        success: true,
        data: result.Items,
        meta: {
          count: result.Items.length,
          userRole: role
        }
      });
    }

  } catch (error) {
    next(error);
  }
});

module.exports = router;