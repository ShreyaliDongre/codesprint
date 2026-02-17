const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve Static Frontend Files
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes (Placeholders for future logic)
app.get('/api/status', (req, res) => {
    res.json({ status: 'ONLINE', timestamp: new Date() });
});

// Fallback to index.html for SPA-like behavior (optional, but good for navigation)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`>> SYSTEM ONLINE. LISTENING ON PORT ${PORT}`);
    console.log(`>> ACCESS UPLINK: http://localhost:${PORT}`);
});
