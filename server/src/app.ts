import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (env.corsAllowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        if (env.isProduction) {
          callback(new Error(`Origin ${origin} is not permitted by CORS policy`));
          return;
        }
        callback(null, true);
      },
      credentials: true,
    })
  );

  // Capture rawBody for Razorpay webhook HMAC signature verification
  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as express.Request).rawBody = buf.toString('utf8');
      },
    })
  );
  app.use(express.urlencoded({ extended: true }));

  app.use('/api', routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
