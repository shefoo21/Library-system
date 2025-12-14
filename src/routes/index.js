/**
 * Main Routes
 * All application routes are defined here
 */

const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

// Home route
router.get('/', homeController.getHome);

// API routes
router.get('/api/hello', homeController.getHello);
router.get('/api/status', homeController.getStatus);
router.post('/api/login', homeController.login);

module.exports = router;