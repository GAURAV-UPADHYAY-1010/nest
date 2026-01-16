// src/controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register new user
exports.register = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Logic to force "gaurav" email to be admin (Optional security layer)
        let finalRole = 'buyer';
        if (email.toLowerCase() === process.env.ADMIN_EMAIL) {
            finalRole = 'admin';
        } else if (role === 'owner' || role === 'agent') {
            finalRole = role;
        }

        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password,
            phone,
            role: finalRole
        });

        res.status(201).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            token: generateToken(user._id)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Login user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // --- 1. SUPER ADMIN CHECK (Via .ENV) ---
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            
            let adminUser = await User.findOne({ email: process.env.ADMIN_EMAIL });

            if (!adminUser) {
                // Create Admin if not exists (Send RAW password, Model will hash it)
                adminUser = await User.create({
                    name: 'Super Admin',
                    email: process.env.ADMIN_EMAIL,
                    password: process.env.ADMIN_PASSWORD, 
                    phone: '0000000000',
                    role: 'admin'
                });
            } else {
                // Ensure role is admin
                if (adminUser.role !== 'admin') {
                    adminUser.role = 'admin';
                    await adminUser.save();
                }
            }

            return res.json({
                _id: adminUser.id,
                name: adminUser.name,
                email: adminUser.email,
                role: 'admin',
                token: generateToken(adminUser._id)
            });
        }

        // --- 2. NORMAL USER LOGIN ---
        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users (Admin only)
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Delete user
// @route DELETE /api/auth/users/:id
exports.deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};