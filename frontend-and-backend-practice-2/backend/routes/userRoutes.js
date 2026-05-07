const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { ROLES } = require('../config/constants');
const { cacheMiddleware } = require('../middleware/cache'); // добавить

const USERS_CACHE_TTL = 60; // 1 минута

router.get('/', 
  authMiddleware, 
  roleMiddleware([ROLES.ADMIN]), 
  cacheMiddleware(() => 'users:all', USERS_CACHE_TTL), 
  userController.getAllUsers
);

router.get('/:id', 
  authMiddleware, 
  roleMiddleware([ROLES.ADMIN]), 
  cacheMiddleware((req) => `users:${req.params.id}`, USERS_CACHE_TTL), 
  userController.getUserById
);

router.put('/:id', authMiddleware, roleMiddleware([ROLES.ADMIN]), userController.updateUser);
router.delete('/:id', authMiddleware, roleMiddleware([ROLES.ADMIN]), userController.blockUser);

module.exports = router;