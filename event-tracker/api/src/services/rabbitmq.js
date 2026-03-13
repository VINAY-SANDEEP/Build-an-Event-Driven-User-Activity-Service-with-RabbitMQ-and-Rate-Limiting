const amqplib = require('amqplib');

let connection = null;
let channel = null;

async function connectRabbitMQ() {
  const rabbitMqUrl = process.env.RABBITMQ_URL || 'amqp://localhost';
  try {
    connection = await amqplib.connect(rabbitMqUrl);
    channel = await connection.createChannel();
    await channel.assertQueue('user_activities', { durable: true });
    console.log('Connected to RabbitMQ and asserted queue: user_activities');
    return channel;
  } catch (error) {
    console.error('RabbitMQ connection error:', error);
    throw error;
  }
}

async function publishMessage(queue, message) {
  if (!channel) {
    console.error('RabbitMQ channel not established');
    return false;
  }
  try {
    const msgBuffer = Buffer.from(JSON.stringify(message));
    return channel.sendToQueue(queue, msgBuffer, { persistent: true });
  } catch (error) {
    console.error('Failed to publish message:', error);
    return false;
  }
}

async function closeRabbitMQ() {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
  } catch (error) {
    console.error('Error closing RabbitMQ:', error);
  }
}

module.exports = { connectRabbitMQ, publishMessage, closeRabbitMQ };
