// src/models/Property.js
const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // This links the property to the User model (Shayam)
        required: true
    },
    media: [{
        url: { type: String, required: true },
        type: { type: String, enum: ['image', 'video'], default: 'image' },
        label: { type: String, default: 'General' }
    }],
    title: {
        type: String,
        required: [true, 'Please add a property title']
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    address: {
        type: String,
        required: [true, 'Please add an address']
    },
    city: {
        type: String,
        required: [true, 'Please add a city']
    },
    price: {
        type: Number,
        required: [true, 'Please add a price']
    },
    type: {
        type: String,
        enum: ['rent', 'sale'], // Can only be Rent or Sale
        required: true
    },
    userType: { 
        type: String, 
        enum: ['owner', 'agent'], 
        default: 'owner' 
    },
    isSold: { 
        type: Boolean, 
        default: false 
    },
    bedrooms: {
        type: Number,
        required: true
    },
    bathrooms: {
        type: Number,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Property', propertySchema);