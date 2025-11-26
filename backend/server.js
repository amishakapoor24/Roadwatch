const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/authRoutes');
const reportRoutes = require('./routes/reportRoutes');
const routeList = require('./routes/routeList');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 5000;

app.use('/api/auth', authRoutes);
app.use('/api', reportRoutes);
app.use('/api', routeList);

app.get('/', (req, res) => {
  res.json({ message: 'RoadWatch backend is running' });
});

async function start() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (mongoUri) {
      // try connecting to provided MongoDB URI
      await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
      console.log('Connected to MongoDB');
    } else {
      // No URI provided — run in-memory fallback mode. Routes already support in-memory storage.
      console.log('No MONGODB_URI provided — running in in-memory fallback mode. Data will not persist across restarts.');
    }
  } catch (err) {
    console.warn('Warning: Could not connect to MongoDB. Running in in-memory fallback mode. Error:', err.message || err);
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });

  const shutdown = async () => {
    console.log('Shutting down...');
    try { await mongoose.disconnect(); } catch (e) {}
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
