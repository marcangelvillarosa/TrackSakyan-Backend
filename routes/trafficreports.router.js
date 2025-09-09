const express = require('express');
const router = express.Router();
const trafficController = require('../controller/trafficreports.controller');
const upload = require('../middleware/multer'); // ✅ import multer middleware

// Test endpoint
router.get('/test', trafficController.testEndpoint);

// GET all traffic reports
router.get('/', trafficController.getTrafficReports);

// POST a new traffic report
router.post('/', upload.single('image'), trafficController.createTrafficReport);

module.exports = router;