const express = require('express');
const { DynamoDBService } = require('../services/dynamodb');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const dynamoDb = new DynamoDBService();

router.use(protect);

/**
 * @route   GET /api/v1/workorders
 * @desc    Get work orders based on user role
 * @access  Private
 */
router.get('/', async (req, res, next) => {
  try {
    const { tenantId, role, userId } = req.user;
    const { status } = req.query;
    
    if (role === 'WORKER') {
      // Workers see work orders assigned to them
      const gsiKey = status ? 
        `WORKORDER#${tenantId}#STATUS#${status.toUpperCase()}` :
        `WORKER#${userId}`;
        
      const result = await dynamoDb.query({
        IndexName: 'GSI2',
        KeyConditionExpression: 'gsi2pk = :gsiPk',
        ExpressionAttributeValues: {
          ':gsiPk': gsiKey
        }
      });

      res.json({
        success: true,
        data: result.Items,
        meta: {
          count: result.Items.length,
          userRole: role,
          status: status || 'all'
        }
      });
    } else {
      // Landlords and tenants see work orders based on different criteria
      const result = await dynamoDb.getEntitiesByType(tenantId, 'WORKORDER');

      let filteredItems = result.Items;
      if (status) {
        filteredItems = result.Items.filter(item => 
          item.status === status.toUpperCase()
        );
      }

      res.json({
        success: true,
        data: filteredItems,
        meta: {
          count: filteredItems.length,
          userRole: role,
          status: status || 'all'
        }
      });
    }

  } catch (error) {
    next(error);
  }
});

module.exports = router;