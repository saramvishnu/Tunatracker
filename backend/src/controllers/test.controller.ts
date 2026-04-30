import { Request, Response } from 'express';

export const testRoute = (req: Request, res: Response) => {
    res.json({ message: 'Tunatracker API is working correctly!' });
};
