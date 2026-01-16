// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

// Import Routes
const authRoutes = require('./src/routes/authRoutes'); // <--- ADD THIS
const propertyRoutes = require('./src/routes/propertyRoutes'); // <--- ADD THIS

const app = express();

connectDB();

app.use(express.json());
app.use(cors());

// Use Routes
app.use('/api/auth', authRoutes); // <--- ADD THIS. This sets the base URL.
app.use('/api/properties', propertyRoutes); // <--- ADD THIS

app.get('/', (req, res) => {
    res.send('Welcome to the Nest Real Estate API');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});