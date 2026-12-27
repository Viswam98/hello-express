import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = process.hrtime.bigint();
  const requestId =
    (req.headers['x-request-id'] as string | undefined) || crypto.randomUUID().slice(0, 8);

  res.setHeader('X-Request-Id', requestId);

  const forwardedFor = req.headers['x-forwarded-for'];
  const clientIp =
    typeof forwardedFor === 'string'
      ? forwardedFor.split(',')[0].trim()
      : req.socket.remoteAddress || '-';

  // Logs one summary line once the response finishes flushing (avoids double-logging
  // normal requests while still capturing final status and total duration).
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    console.log(
      `${clientIp} ${req.method} ${req.originalUrl} ${res.statusCode} ${Number(durationMs.toFixed(2))}ms [${requestId}]`
    );
  });
  
  // Catches client disconnects/timeouts before Express completes the response;
  // skipped on normal requests because res.writableEnded is already true.
  res.on('close', () => {
    if (!res.writableEnded) {
      const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
      console.log(
        `${clientIp} ${req.method} ${req.originalUrl} ABORTED ${Number(durationMs.toFixed(2))}ms [${requestId}]`
      );
    }
  });

  next();
}
