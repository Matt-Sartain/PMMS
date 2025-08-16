const express = require('express');
const { DynamoDBService } = require('../services/dynamodb');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const dynamoDb = new DynamoDBService();

router.use(protect);

/**
 * @route   GET /api/v1/payments
 * @desc    Get payments based on user role
 * @access  Private
 */
router.get('/', async (req, res, next) => {
  try {
    const { tenantId, role } = req.user;
    const { leaseId } = req.query;
    
    if (leaseId) {
      // Get payments for specific lease
      const result = await dynamoDb.query({
        IndexName: 'GSI3',
        KeyConditionExpression: 'gsi3pk = :leaseKey',
        ExpressionAttributeValues: {
          ':leaseKey': `LEASE#${leaseId}`
        }
      });

      const payments = result.Items.filter(item => item.entity === 'PAYMENT');

      res.json({
        success: true,
        data: payments,
        meta: {
          count: payments.length,
          leaseId
        }
      });
    } else {
      // Get all payments for tenant
      const result = await dynamoDb.getEntitiesByType(tenantId, 'PAYMENT');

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