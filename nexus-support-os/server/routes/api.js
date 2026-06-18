const express = require('express');
const router = express.Router();

// Middlewares
const { verifyToken, isAdmin } = require('../middleware/auth');

// Controllers
const authController = require('../controllers/auth');
const ticketController = require('../controllers/ticket');
const queueController = require('../controllers/queue');
const chatController = require('../controllers/chat');
const dashboardController = require('../controllers/dashboard');

// --- AUTHENTICATION ROUTES ---
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/profile', verifyToken, authController.getProfile);

// --- TICKET MANAGEMENT ROUTES ---
router.post('/tickets', verifyToken, ticketController.createTicket);
router.get('/tickets', verifyToken, ticketController.getTickets);
router.get('/tickets/:id', verifyToken, ticketController.getTicketById);
router.put('/tickets/:id', verifyToken, ticketController.updateTicket);

// --- QUEUE SYSTEM ROUTES ---
router.get('/queue', verifyToken, queueController.getQueueStatus);

// --- AI CHAT SYSTEM ROUTES ---
router.post('/chat', verifyToken, chatController.sendMessage);
router.get('/chat', verifyToken, chatController.getChatHistory);

// --- DASHBOARD & ANALYTICS ROUTES ---
router.get('/dashboard', verifyToken, dashboardController.getUserDashboardData);
router.get('/admin/analytics', verifyToken, isAdmin, dashboardController.getAdminAnalytics);
router.get('/users', verifyToken, isAdmin, authController.getUsers);

module.exports = router;
