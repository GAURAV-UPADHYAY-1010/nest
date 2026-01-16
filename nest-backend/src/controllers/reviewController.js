// src/controllers/reviewController.js
const Review = require('../models/Review');
const Property = require('../models/Property');

// @desc    Add a review to a property
// @route   POST /api/properties/:propertyId/reviews
// @access  Private
exports.addReview = async (req, res) => {
    try {
        const propertyId = req.params.propertyId;

        // Check if property exists
        const property = await Property.findById(propertyId);
        if(!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        // Create review
        const review = await Review.create({
            user: req.user.id,
            property: propertyId,
            rating: req.body.rating,
            comment: req.body.comment
        });

        res.status(201).json(review);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get reviews for a property
// @route   GET /api/properties/:propertyId/reviews
// @access  Public
exports.getReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ property: req.params.propertyId })
                                    .populate('user', 'name'); // Show reviewer's name
        res.status(200).json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete review
// @route   DELETE /api/properties/:propertyId/reviews/:reviewId
// @access  Private (Admin or Review Author)
// Find the 'deleteReview' function and REPLACE it with this:
exports.deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.reviewId);
        if (!review) return res.status(404).json({ message: 'Review not found' });

        // Allow deletion if: User is Admin OR User is the Review Author
        if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized to delete this review' });
        }

        await Review.findByIdAndDelete(req.params.reviewId);
        res.json({ message: 'Review removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// @desc Get ALL reviews (Admin dashboard)
exports.getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find().populate('user', 'name').populate('property', 'title');
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

// @desc Delete review (Admin)
// @route DELETE /api/properties/admin/reviews/:id
exports.deleteReviewAdmin = async (req, res) => {
    try {
        await Review.findByIdAndDelete(req.params.id);
        res.json({ message: 'Review deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};