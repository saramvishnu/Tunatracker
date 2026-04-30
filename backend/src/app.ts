import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import routes from './routes';
import connectDB from './config/db';
import authRoutes from './routes/auth.routes';


const app: Express = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal Server Error' });
});

export default app;
