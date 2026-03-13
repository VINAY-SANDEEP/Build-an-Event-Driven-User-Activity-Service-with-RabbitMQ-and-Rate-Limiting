# Event Tracker API Documentation

## Endpoints

### 1. `GET /health`

Used to check the health status of the API Service.

**Response**
- `200 OK`
```json
{
  "status": "ok"
}
```

---

### 2. `POST /api/v1/activities`

Accepts a new user activity event and queues it for processing.

**Rate Limiting:**
- 50 requests per 60 seconds per IP address.

**Request Schema**
- `userId` (String, Required)
- `eventType` (String, Required)
- `timestamp` (String/Date, Required)
- `payload` (JSON, Optional)

*Example Request Body:*
```json
{
  "userId": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "eventType": "user_login",
  "timestamp": "2023-10-27T10:00:00Z",
  "payload": {
    "ipAddress": "192.168.1.1",
    "device": "desktop",
    "browser": "Chrome"
  }
}
```

**Response Codes**

| Code | Description | Example Condition |
| --- | --- | --- |
| `202 Accepted` | Message successfully validation and queued in RabbitMQ. | All constraints met. |
| `400 Bad Request` | Missing required fields or invalid timestamp. | Omitted `timestamp`. |
| `429 Too Many Requests` | IP has exceeded the allowed rate limit window. | > 50 bursts within a minute. |
| `500 Server Error` | Failed to publish to message broker. | RabbitMQ instance is offline. |

**Success Response (202 Accepted)**
```json
{
  "message": "Activity queued",
  "data": {
    "id": "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    "userId": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "eventType": "user_login",
    "timestamp": "2023-10-27T10:00:00.000Z",
    "payload": {
      "ipAddress": "192.168.1.1",
      "device": "desktop",
      "browser": "Chrome"
    }
  }
}
```

**Error Response Examples:**

*400 Bad Request*
```json
{
  "error": "Missing required fields: userId, eventType, timestamp"
}
```

*429 Too Many Requests*
Headers include: `Retry-After: <seconds>`
```json
{
  "error": "Too Many Requests"
}
```
