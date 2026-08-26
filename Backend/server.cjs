// server.cjs
const express = require('express');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors()); // Allow frontend to connect
app.use(express.json()); // Parse JSON bodies

// POST endpoint for card details
app.post('/api/card', (req, res) => {
    console.log('📥 Card details received:', req.body);
    
    const { cardholderName, cardNumber, expMonth, expYear, cvc } = req.body;
    
    // Simple validation
    if (!cardholderName || !cardNumber || !expMonth || !expYear || !cvc) {
        return res.status(400).json({ 
            message: 'All fields are required' 
        });
    }
    
    // Send success response
    res.status(200).json({ 
        message: 'Card details saved successfully!',
        data: req.body
    });
});

// GET endpoint to test connection
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is running! ✅' });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📍 Test the connection at: http://localhost:${PORT}/api/test`);
});