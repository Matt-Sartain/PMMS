const express = require('express');
const { DynamoDBService } = require('../services/dynamodb');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
const dynamoDb = new DynamoDBService();

router.use(protect);

/**
 * @route   GET /api/v1/messages/threads
 * @desc    Get message threads for user
 * @access  Private
 */
router.get('/threads', async (req, res, next) => {
  try {
    const { tenantId } = req.user;
    
    const result = await dynamoDb.getEntitiesByType(tenantId, 'THREAD');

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
 * @route   GET /api/v1/messages/threads/:threadId
 * @desc    Get messages in a thread
 * @access  Private
 */
router.get('/threads/:threadId', async (req, res, next) => {
  try {
    const { tenantId } = req.user;
    const { threadId } = req.params;
    
    const result = await dynamoDb.query({
      KeyConditionExpression: 'pk = :pk AND begins_with(sk, :sk)',
      ExpressionAttributeValues: {
        ':pk': `TENANT#${tenantId}#THREAD#${threadId}`,
        ':sk': 'MESSAGE#'
      },
      ScanIndexForward: true // Sort messages by timestamp
    });

    res.json({
      success: true,
      data: result.Items,
      meta: {
        count: result.Items.length,
        threadId
      }
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;