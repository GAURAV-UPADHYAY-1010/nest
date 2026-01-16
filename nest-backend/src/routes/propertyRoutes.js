// nest-backend/src/routes/propertyRoutes.js
const express = require('express');
const router = express.Router();

// 1. Import Property Controllers
const { 
    getProperties, 
    getProperty, 
    createProperty, 
    deleteProperty ,toggleSold
} = require('../controllers/propertyController');

// 2. Import Review Controllers (Importing them only once here)
const { 
    addReview, 
    getReviews, 
    deleteReview,
    getAllReviews,       // Admin only
    deleteReviewAdmin    // Admin only
} = require('../controllers/reviewController'); 

// 3. Import Middleware & Config
const { protect } = require('../middlewares/authMiddleware');
const parser = require('../config/cloudinary'); 

// --- PROPERTY ROUTES ---
router.get('/', getProperties);
router.get('/:id', getProperty);
router.post('/', protect, parser.array('mediaFiles', 10), createProperty);
router.delete('/:id', protect, deleteProperty);
router.put('/:id/sold', protect, toggleSold); // <--- ADD THIS LINE

// --- ADMIN ROUTES ---
router.get('/admin/reviews', protect, getAllReviews);
router.delete('/admin/reviews/:id', protect, deleteReviewAdmin);

// --- REVIEW ROUTES ---
router.post('/:propertyId/reviews', protect, addReview);
router.get('/:propertyId/reviews', getReviews);
router.delete('/:propertyId/reviews/:reviewId', protect, deleteReview);

module.exports = router;