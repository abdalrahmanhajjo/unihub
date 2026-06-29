import express, { Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';

import swaggerSpec from './config/swagger';
import routes from './routes';
import notFound from './middleware/notFound';
import errorHandler from './middleware/errorHandler';

const app = express();

// ---- Security & parsing -------------------------------------------------------
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Request logging (quiet during tests) -------------------------------------
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ---- Rate limiting (applied to the API surface) -------------------------------
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { message: 'Too many requests, please try again later.', statusCode: 429 },
  },
});
app.use('/api', apiLimiter);

// ---- API documentation --------------------------------------------------------
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));
// Raw spec (handy for importing into other tools)
app.get('/api/docs.json', (_req: Request, res: Response) => {
  res.json(swaggerSpec);
});

// ---- Welcome route ------------------------------------------------------------
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the UniHub API',
    documentation: '/api/docs',
    health: '/api/health',
  });
});

// ---- Feature routes -----------------------------------------------------------
app.use('/api', routes);

// ---- 404 + global error handler (must be last) --------------------------------
app.use(notFound);
app.use(errorHandler);

export default app;
