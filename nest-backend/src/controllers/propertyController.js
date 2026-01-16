// src/controllers/propertyController.js
const Property = require('../models/Property');

// @desc    Get all properties
// @route   GET /api/properties
// @access  Public
exports.getProperties = async (req, res) => {
    try {
        const properties = await Property.find(); 
        res.status(200).json(properties);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
exports.getProperty = async (req, res) => {
    try {
        // .populate() fetches the owner's name/email instead of just their ID
        const property = await Property.findById(req.params.id).populate('owner', 'name email phone');
        
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }
        res.status(200).json(property);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new property
// @route   POST /api/properties
// @access  Private (Only logged in users)
exports.createProperty = async (req, res) => {
    try {
        req.body.owner = req.user.id;

        // --- HANDLE MULTIPLE MEDIA UPLOADS ---
        let mediaData = [];
        
        if (req.files && req.files.length > 0) {
            // req.body.labels will come as an array (or single string if 1 item)
            // We ensure it's always an array for easier mapping
            let labels = req.body.labels || [];
            if (!Array.isArray(labels)) labels = [labels];

            mediaData = req.files.map((file, index) => {
                // Determine type based on extension
                const isVideo = file.mimetype.startsWith('video');
                return {
                    url: file.path,
                    type: isVideo ? 'video' : 'image',
                    label: labels[index] || 'General View' // Map label to file index
                };
            });
        }
        
        req.body.media = mediaData; // Save to the new 'media' field
        // -------------------------------------

        const property = await Property.create(req.body);
        res.status(201).json(property);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (Owner or Admin)
exports.deleteProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        // Check if user is the owner OR an admin
        if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized to delete this property' });
        }

        await property.deleteOne(); // Delete from DB

        res.status(200).json({ message: 'Property removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// Add this new function at the bottom
exports.toggleSold = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) return res.status(404).json({ message: 'Property not found' });

        // Check if user is the owner
        if (property.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        property.isSold = !property.isSold; // Toggle true/false
        await property.save();

        res.json({ message: `Property marked as ${property.isSold ? 'Sold' : 'Available'}`, isSold: property.isSold });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};