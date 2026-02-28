const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
// app.use('/api', require('./app/routes/api'));

app.get('/', (req, res) => {
    res.send('EduVoice Backend Server is Running');
});

app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
});
