const express = require('express');
const bcrypt = require('bcryptjs');
const { DynamoDBService } = require('../services/dynamodb');
const { generateToken } = require('../middleware/authMiddleware');

const router = express.Router();
const dynamoDb = new DynamoDBService();

// Mock password for local development (would use Cognito in production)
const MOCK_PASSWORD = 'password123';

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user (mock authentication for local development)
 * @access  Public
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password, tenantDomain } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { message: 'Email and password are required' }
      });
    }
 // Generate JWT token
    const testing = false
    if (testing) {
      res.json({
        success: true,
        data: {
          user: {
            userId: 'user.userId',
            tenantId: 'user.tenantId',
            role: 'user.role',
            name: 'user.name',
            email: 'user.email',
            status: 'user.status'
          }
        }
      });
    }
    // Find user by email using GSI1
    const userResult = await dynamoDb.query({
      IndexName: 'GSI1',
      KeyConditionExpression: 'gsi1pk = :email',
      ExpressionAttributeValues: {
        ':email': `EMAIL#${email.toLowerCase()}`
      }
    });

    if (!userResult.Items || userResult.Items.length === 0) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid credentials' }
      });
    }

    const user = userResult.Items[0];

    // Check if user is active
    if (user.status !== 'ACTIVE') {
      return res.status(401).json({
        success: false,
        error: { message: 'Account is not active' }
      });
    }

    // Verify tenant domain if provided
    if (tenantDomain && !user.tenantId.includes(tenantDomain)) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid tenant domain' }
      });
    }

    // For local development, use mock password verification
    // In production, this would authenticate with Cognito
    if (password !== MOCK_PASSWORD) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid credentials' }
      });
    }

    // Generate JWT token
    const token = generateToken(user);

    res.json({
      success: true,
      data: {
        token,
        user: {
          userId: user.userId,
          tenantId: user.tenantId,
          role: user.role,
          name: user.name,
          email: user.email,
          status: user.status
        }
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user (placeholder for local development)
 * @access  Public
 */
router.post('/logout', (req, res) => {
  // In production, this would invalidate the Cognito session
  res.json({
    success: true,
    data: { message: 'Logged out successfully' }
  });
});

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { message: 'No token provided' }
      });
    }

    const token = authHeader.split(' ')[1];
    
    // For demo purposes, return mock user data
    // In production, this would verify the token with Cognito
    const jwt = require('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'local-development-secret-key';
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Get fresh user data from database
      const userResult = await dynamoDb.query({
        IndexName: 'GSI1',
        KeyConditionExpression: 'gsi1pk = :email',
        ExpressionAttributeValues: {
          ':email': `EMAIL#${decoded.email}`
        }
      });

      if (!userResult.Items || userResult.Items.length === 0) {
        return res.status(404).json({
          success: false,
          error: { message: 'User not found' }
        });
      }

      const user = userResult.Items[0];

      res.json({
        success: true,
        data: {
          userId: user.userId,
          tenantId: user.tenantId,
          role: user.role,
          name: user.name,
          email: user.email,
          phone: user.phone,
          status: user.status,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      });

    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid token' }
      });
    }

  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token (placeholder for local development)
 * @access  Public
 */
router.post('/refresh', (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      error: { message: 'Refresh token required' }
    });
  }

  // In production, this would refresh the Cognito tokens
  // For local development, just return a success message
  res.json({
    success: true,
    data: {
      message: 'Token refresh would be handled by Cognito in production',
      accessToken: 'mock-refreshed-token'
    }
  });
});

/**
 * @route   GET /api/v1/auth/users
 * @desc    Get all users for demo purposes (local development only)
 * @access  Public
 */
router.get('/users', async (req, res, next) => {
  try {
    const result = await dynamoDb.scan({
      FilterExpression: 'entity = :entity',
      ExpressionAttributeValues: {
        ':entity': 'USER'
      }
    });

    const users = result.Items.map(user => ({
      userId: user.userId,
      tenantId: user.tenantId,
      role: user.role,
      name: user.name,
      email: user.email,
      status: user.status
    }));

    res.json({
      success: true,
      data: users,
      meta: {
        count: users.length,
        note: 'This endpoint is for local development only. In production, use proper authentication.'
      }
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;