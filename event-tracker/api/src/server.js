const express = require('express');
const cors = require('cors');
const activityRoutes = require('./routes/activityRoutes');
const { connectRabbitMQ } = require('./services/rabbitmq');

const app = express();
app.use(express.json());
app.use(cors());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/v1/activities', activityRoutes);

const PORT = process.env.API_PORT || 3000;

async function startServer() {
  try {
    await connectRabbitMQ();
    app.listen(PORT, () => {
      console.log(`API server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;
