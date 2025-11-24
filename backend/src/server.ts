import express, { Request, Response } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import v1Router from './routes/v1';

export function createServer() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(morgan('dev'));

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/v1', v1Router);

  // basic error handler
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'internal_server_error' });
  });

  return app;
}
