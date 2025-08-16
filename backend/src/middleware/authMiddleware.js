const jwt = require('jsonwebtoken');
const { DynamoDBService } = require('../services/dynamodb');

const dynamoDb = new DynamoDBService();

// Mock JWT secret for local development
const JWT_SECRET = process.env.JWT_SECRET || 'local-development-secret-key';

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: { message: 'Not authorized, no token provided' }
      });
    }

    try {
      // For local development, we'll use a simple JWT verification
      // In production, this would verify against Cognito
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Get user from database
      const user = await dynamoDb.query({
        IndexName: 'GSI1',
        KeyConditionExpression: 'gsi1pk = :email',
        ExpressionAttributeValues: {
          ':email': `EMAIL#${decoded.email}`
        }
      });

      if (!user.Items || user.Items.length === 0) {
        return res.status(401).json({
          success: false,
          error: { message: 'User not found' }
        });
      }

      // Add user info to request
      req.user = {
        userId: user.Items[0].userId,
        tenantId: user.Items[0].tenantId,
        email: user.Items[0].email,
        role: user.Items[0].role,
        name: user.Items[0].name,
        status: user.Items[0].status
      };

      next();
    } catch (jwtError) {
      console.error('JWT verification error:', jwtError);
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid token' }
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: { message: 'Server error during authentication' }
    });
  }
};

// Check if user has required role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Not authorized' }
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { message: `Access denied. Required roles: ${roles.join(', ')}` }
      });
    }

    next();
  };
};

// Check if user belongs to the tenant
const checkTenantAccess = (req, res, next) => {
  const tenantId = req.params.tenantId || req.body.tenantId || req.query.tenantId;
  
  if (tenantId && tenantId !== req.user.tenantId) {
    return res.status(403).json({
      success: false,
      error: { message: 'Access denied. Cannot access data from other tenants' }
    });
  }

  next();
};

// Generate JWT token for local development
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user.userId,
      email: user.email,
      tenantId: user.tenantId,
      role: user.role
    },
    JWT_SECRET,
    {
      expiresIn: '24h'
    }
  );
};

module.exports = {
  protect,
  authorize,
  checkTenantAccess,
  generateToken
};