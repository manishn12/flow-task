import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import AppError from './utils/AppError.js';
import AppResponse from './utils/AppResponse.js';

const app: Application = express();
const PORT = process.env.PORT || 8080;

process.on('uncaughtException', (err: Error) => {
  console.error('Uncaught Exception', err);
  process.exit(1);
});

process.on('unhandledRejection', (err: unknown) => {
  console.error('Unhandled Rejection', err);
  server?.close(() => process.exit(1));
});

app.use(express.json());
app.use(cors());

app.get('/', (req: Request, res: Response) => {
  res.status(200).json(new AppResponse<string>('Health check successful', 'Success'));
});

app.use((req: Request, res: Response, next: NextFunction) => {
  const error = new AppError(`Cannot find ${req.originalUrl} on this server!`, 404);
  next(error);
});

app.use((error: AppError, _req: Request, res: Response, _next: NextFunction) => {
  if (!error.isOperational) {
    console.error('Unexpected Error:', error);
  }
  const statusCode: number = error.statusCode || 500;
  const message: string = error.message || 'Internal Server Error';
  res.status(statusCode).json(new AppResponse<string>(message, 'Error'));
});

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
