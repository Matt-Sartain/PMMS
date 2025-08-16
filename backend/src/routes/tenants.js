const express = require('express');
const { DynamoDBService } = require('../services/dynamodb');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();
const dynamoDb = new DynamoDBService();

router.use(protect);

/**
 * @route   GET /api/v1/tenants
 * @desc    Get tenant information
 * @access  Private
 */
router.get('/', async (req, res, next) => {
  try {
    const { tenantId } = req.user;
    
    const tenant = await dynamoDb.get(
      `TENANT#${tenantId}#META`,
      `TENANT#${tenantId}`
    );

    if (!tenant) {
      return res.status(404).json({
        success: false,
        error: { message: 'Tenant not found' }
      });
    }

    res.json({
      success: true,
      data: tenant
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;