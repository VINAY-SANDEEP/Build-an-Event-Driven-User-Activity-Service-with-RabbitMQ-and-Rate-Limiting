const rateLimitMap = new Map();

const RATE_LIMIT_WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000;
const RATE_LIMIT_MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 50;

setInterval(() => {
  // periodically clear map to avoid memory leak if process runs forever
  rateLimitMap.clear();
}, RATE_LIMIT_WINDOW_MS);

function rateLimiter(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();

  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, {
      count: 1,
      startTime: now
    });
    return next();
  }

  const record = rateLimitMap.get(ip);
  const timePassed = now - record.startTime;

  if (timePassed > RATE_LIMIT_WINDOW_MS) {
    record.count = 1;
    record.startTime = now;
    return next();
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfter = Math.ceil((RATE_LIMIT_WINDOW_MS - timePassed) / 1000);
    res.setHeader('Retry-After', retryAfter.toString());
    return res.status(429).json({ error: 'Too Many Requests' });
  }

  record.count += 1;
  next();
}

module.exports = { rateLimiter, rateLimitMap };
