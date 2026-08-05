import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import AppError from './utils/AppError.js';
import AppResponse from './utils/AppResponse.js';
import { connectMongoDB } from './configs/mongo.js';
import authRoutes from './routes/auth.route.js';
import projectRoutes from './routes/project.route.js';
import taskRoutes from './routes/task.route.js';
import cookieParser from 'cookie-parser';
import passport, { Profile } from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { GOOGLE_STRATEGY_OBJ } from './constants/app.constants.js';

const app: Application = express();
const PORT = process.env.PORT || 8080;
const corsOptions = {
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://flowtask.local:5173', 'http://app.flowtask.local:5173', 'http://flowtask.local:5174', 'http://flowtask.local:5175'],
  credentials: true,
};

process.on('uncaughtException', (err: Error) => {
  console.error('Uncaught Exception', err);
  process.exit(1);
});

process.on('unhandledRejection', (err: unknown) => {
  console.error('Unhandled Rejection', err);
  server?.close(() => process.exit(1));
});

(async () => {
  await connectMongoDB();
})()

app.use(express.json());
app.use(cors(corsOptions));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

// any way to send this accessToken to controller to save this into db.
const googleStrategy = new GoogleStrategy(GOOGLE_STRATEGY_OBJ, (accessToken, refreshToken, profile: Profile, done) => {
  done(null, profile);
})
passport.use(googleStrategy);

app.get('/', (req: Request, res: Response) => {
  res.status(200).json(new AppResponse<string>('Success', 'Health check successful'));
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/tasks', taskRoutes);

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
  res.status(statusCode).json(new AppResponse<string>('Error', message));
});

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
