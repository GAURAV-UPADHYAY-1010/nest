// nest-backend/src/routes/authRoutes.js
const express = require('express');
const router = express.Router();

// IMPORTS: Make sure getAllUsers and deleteUser are here!
const { 
    register, 
    login, 
    getAllUsers, // <--- CHECK THIS
    deleteUser   // <--- CHECK THIS
} = require('../controllers/authController');

const { protect } = require('../middlewares/authMiddleware');

// Define the Routes
router.post('/register', register);
router.post('/login', login);

// Admin Routes
router.get('/users', protect, getAllUsers);      // <--- THIS FETCHES THE LIST
router.delete('/users/:id', protect, deleteUser); // <--- THIS DELETES USERS

module.exports = router;