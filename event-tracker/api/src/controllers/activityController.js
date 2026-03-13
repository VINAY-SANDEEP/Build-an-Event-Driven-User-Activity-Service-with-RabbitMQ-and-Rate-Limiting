const { v4: uuidv4 } = require('uuid');
const { publishMessage } = require('../services/rabbitmq');

async function createActivity(req, res) {
  try {
    const { userId, eventType, timestamp, payload } = req.body;

    if (!userId || !eventType || !timestamp) {
      return res.status(400).json({ error: 'Missing required fields: userId, eventType, timestamp' });
    }

    const parsedTimestamp = new Date(timestamp);
    if (isNaN(parsedTimestamp.getTime())) {
      return res.status(400).json({ error: 'Invalid timestamp format' });
    }

    const activityEvent = {
      id: uuidv4(),
      userId,
      eventType,
      timestamp: parsedTimestamp.toISOString(),
      payload: payload || {}
    };

    const isPublished = await publishMessage('user_activities', activityEvent);

    if (isPublished) {
      return res.status(202).json({ message: 'Activity queued', data: activityEvent });
    } else {
      return res.status(500).json({ error: 'Failed to queue activity' });
    }
  } catch (error) {
    console.error('Error in createActivity:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

module.exports = { createActivity };
