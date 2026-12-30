const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const app = express();
const authRoutes = require('./routes/authRoutes');

// Middleware
app.use(cors()); // Frontend requests allow
app.use(express.json()); // for JSON data read

app.use('/api/auth', authRoutes); // Auth routes


app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.status(200).json({
      message: 'Server and Database are working correctly!',
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});