const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const aqiRoutes = require('./routes/aqi');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize MongoDB In-Memory Server
async function connectDB() {
  try {
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    console.log(`Connected to in-memory MongoDB at ${mongoUri}`);
  } catch (error) {
    console.error('Failed to connect to MongoDB', error);
  }
}
connectDB();

// Routes
app.use('/api', aqiRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'Express server is running with MongoDB' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
