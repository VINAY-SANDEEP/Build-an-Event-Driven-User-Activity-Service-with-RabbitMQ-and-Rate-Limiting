# Event Tracker

A production-style event-driven microservice project for tracking user activities asynchronously.

## Project Overview
This project ingests user activity events through a REST API, validates them, and queues them for asynchronous processing via RabbitMQ. A separate consumer service picks up these messages, processes them, and stores the records in MongoDB.

## Architecture Explanation
The architecture follows a microservices pattern with clear separation of concerns:
- **API Service**: (Express.js) Handles incoming HTTP requests, performs IP-based rate limiting (50 req/min), validates payloads, and immediately queues messages to RabbitMQ to return a fast `202 Accepted` response.
- **Message Broker**: (RabbitMQ) Ensures decoupled communication between the API and the Consumer. It handles message buffering and durability (`user_activities` queue).
- **Consumer Service**: (Node.js worker) Listens for RabbitMQ messages. Validates the extracted payload and performs durable storage in MongoDB, enforcing reliable acknowledgment upon success or Negative Acknowledgment (NACK) upon failure.
- **Database**: (MongoDB) Stores the finalized schemas containing event data and timestamps.

## Setup Instructions

1. **Clone the repository.**
2. **Copy the example environment variable file.**
   ```bash
   cp .env.example .env
   ```
3. **Verify Docker and Docker Compose are installed.**

## Running with Docker (Recommended)

To start the entire infrastructure (API, Consumer, RabbitMQ, and MongoDB):

```bash
docker-compose up --build
```

- The API will be available at: `http://localhost:3000`
- RabbitMQ Management UI will be available at: `http://localhost:15672`
- MongoDB will run on `localhost:27017`

### Checking Services
Check if the API is ready:
```bash
curl http://localhost:3000/health
```

## Testing Instructions

You can run unit tests for both microservices individually using Jest. Make sure dependencies are installed inside the specific service folders first.

1. **API Tests:**
   ```bash
   cd api
   npm install
   npm test
   ```

2. **Consumer Tests:**
   ```bash
   cd consumer
   npm install
   npm test
   ```

## RabbitMQ UI Screenshots Instructions
You can visualize the active queues, message rates, and connection states from the built-in RabbitMQ Management Console:
1. Navigate to: [http://localhost:15672](http://localhost:15672)
2. **Username**: `guest`
3. **Password**: `guest`
4. Use the "Queues" tab to observe messages entering the `user_activities` queue. Wait for the Consumer to process them. You can also view message acknowledgment status.
