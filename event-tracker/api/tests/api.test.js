const request = require('supertest');
const app = require('../src/server');
const { rateLimitMap } = require('../src/middlewares/rateLimiter');
const rabbitmq = require('../src/services/rabbitmq');

jest.mock('../src/services/rabbitmq', () => ({
  connectRabbitMQ: jest.fn(),
  publishMessage: jest.fn(),
  closeRabbitMQ: jest.fn()
}));

describe('API Tests', () => {
  beforeEach(() => {
    rateLimitMap.clear();
    jest.clearAllMocks();
    process.env.RATE_LIMIT_MAX_REQUESTS = '50';
    process.env.RATE_LIMIT_WINDOW_MS = '60000';
  });

  it('GET /health returns 200 OK', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('POST /api/v1/activities fails on missing fields', async () => {
    const res = await request(app).post('/api/v1/activities').send({
      userId: 'test-user'
    });
    expect(res.statusCode).toBe(400);
  });

  it('POST /api/v1/activities succeeds on valid data', async () => {
    rabbitmq.publishMessage.mockResolvedValue(true);
    const res = await request(app).post('/api/v1/activities').send({
      userId: 'test-user',
      eventType: 'login',
      timestamp: '2023-10-27T10:00:00Z',
      payload: { device: 'desktop' }
    });
    
    expect(res.statusCode).toBe(202);
    expect(res.body.message).toBe('Activity queued');
    expect(res.body.data.id).toBeDefined();
    expect(rabbitmq.publishMessage).toHaveBeenCalled();
  });

  it('Rate Limiting works', async () => {
    process.env.RATE_LIMIT_MAX_REQUESTS = '2';
    process.env.RATE_LIMIT_WINDOW_MS = '60000';
    
    rabbitmq.publishMessage.mockResolvedValue(true);
    const validPayload = {
      userId: 'test-user',
      eventType: 'login',
      timestamp: '2023-10-27T10:00:00Z'
    };

    // First request
    let res = await request(app).post('/api/v1/activities').send(validPayload);
    expect(res.statusCode).toBe(202);
    
    // Second request
    res = await request(app).post('/api/v1/activities').send(validPayload);
    expect(res.statusCode).toBe(202);
    
    // Third request should be rate limited
    res = await request(app).post('/api/v1/activities').send(validPayload);
    expect(res.statusCode).toBe(429);
    expect(res.body.error).toBe('Too Many Requests');
    expect(res.headers['retry-after']).toBeDefined();
  });
});
