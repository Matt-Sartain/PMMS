const express = require('express');
const { DynamoDBService } = require('../services/dynamodb');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
const dynamoDb = new DynamoDBService();

router.use(protect);

/**
 * @route   GET /api/v1/users
 * @desc    Get all users in the tenant
 * @access  Private (Landlord only)
 */
router.get('/', authorize('LANDLORD'), async (req, res, next) => {
  try {
    const { tenantId } = req.user;
    
    const result = await dynamoDb.getEntitiesByType(tenantId, 'USER');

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

module.exports = router;