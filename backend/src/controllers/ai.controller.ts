import { Response } from 'express';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import Chat from '../models/Chat';
import { AuthRequest } from '../middleware/authMiddleware';

dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

export const getAIResponse = async (req: AuthRequest, res: Response) => {
    try {
        const { prompt } = req.body;
        const userId = req.user?.id;

        if (!prompt) {
             res.status(400).json({ error: 'Prompt is required' });
             return;
        }

        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }

        // Save user message
        await Chat.create({ userId, role: 'user', content: prompt });

        const completion = await openai.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "system", content: "You are a TunaTracker project assistant. Help students and HODs with project tasks, timelines, reports, and academic management. Keep responses concise and professional." },
                { role: "user", content: prompt }
            ],
        });

        const content = completion.choices[0]?.message?.content || "AI is not available right now";
        
        // Save assistant response
        await Chat.create({ userId, role: 'assistant', content });

        res.json({ response: content });
    } catch (error) {
        console.error('Groq API Error:', error);
        res.status(500).json({ response: "AI is not available right now" });
    }
};

export const getChatHistory = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }

        const history = await Chat.find({ userId }).sort({ createdAt: 1 });
        res.json(history);
    } catch (error) {
        console.error('Fetch AI History Error:', error);
        res.status(500).json({ error: 'Failed to fetch chat history' });
    }
};
