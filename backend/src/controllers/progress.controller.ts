import mongoose from 'mongoose';
import { Response } from 'express';
import Progress from '../models/Progress';
import { AuthRequest } from '../middleware/authMiddleware';
import Student from '../models/Student';

// Save progress update
export const saveProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    const { workType, tag, description, progress } = req.body;

    try {
        const student = await Student.findById(req.user?.id);
        if (!student || !student.batchId) {
            res.status(400).json({ message: 'Student is not assigned to any batch' });
            return;
        }

        const newProgress = await Progress.create({
            batchId: student.batchId,
            studentId: student._id,
            workType,
            tag,
            description,
            progress,
            date: new Date()
        });

        res.status(201).json({ ...newProgress.toJSON() });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get raw progress for a batch
export const getBatchProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    const { batchId } = req.params;

    try {
        if (!batchId || typeof batchId !== 'string') {
            res.status(400).json({ message: 'Valid Batch ID is required' });
            return;
        }

        const progressData = await Progress.find({ batchId: new mongoose.Types.ObjectId(batchId) } as any)
            .populate('studentId', 'name email')
            .sort({ date: -1 });
            
        res.json(progressData);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get aggregated analytics for a batch
export const getBatchAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
    const { batchId } = req.params;

    try {
        if (!batchId || typeof batchId !== 'string') {
            res.status(400).json({ message: 'Valid Batch ID is required' });
            return;
        }

        const progressData = await Progress.find({ batchId: new mongoose.Types.ObjectId(batchId) } as any);
        
        if (progressData.length === 0) {
            res.json({
                workTypeDistribution: [],
                batchProgress: 0,
                topTags: [],
                totalUpdates: 0
            });
            return;
        }

        // 1. Work Type Distribution (Pie Chart)
        const workTypes = ['Frontend', 'Backend', 'Database', 'Testing'];
        const distribution = workTypes.map(type => {
            const count = progressData.filter(p => p.workType === type).length;
            return { name: type, value: count };
        }).filter(item => item.value > 0);

        // 2. Average Progress (Bar Chart)
        const totalProgress = progressData.reduce((acc, p) => acc + p.progress, 0);
        const avgProgress = Math.round(totalProgress / progressData.length);

        // 3. Tag Summary (Top tags)
        const tagCounts: Record<string, number> = {};
        progressData.forEach(p => {
            if (p.tag) {
                tagCounts[p.tag] = (tagCounts[p.tag] || 0) + 1;
            }
        });

        const topTags = Object.entries(tagCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        res.json({
            workTypeDistribution: distribution,
            batchProgress: avgProgress,
            topTags,
            totalUpdates: progressData.length
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get a student's streak (consecutive days with progress updates)
export const getStreak = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        let { studentId } = req.params;
        
        if (studentId === 'my') {
            studentId = req.user?.id as string;
        }

        if (!studentId) {
            res.status(400).json({ message: 'Student ID is required' });
            return;
        }

        // Get all distinct dates (as YYYY-MM-DD) the student posted updates
        const progressDocs = await Progress.find(
            { studentId: studentId } as any,
            { date: 1 }
        ).sort({ date: -1 });

        if (progressDocs.length === 0) {
            res.json({ streakCount: 0 });
            return;
        }

        // Normalize dates to YYYY-MM-DD and deduplicate
        const uniqueDays = Array.from(new Set(
            progressDocs.map(p => {
                const d = new Date(p.date);
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            })
        )).sort().reverse(); // most recent first

        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

        // Streak must include today or yesterday to be active
        if (uniqueDays[0] !== todayStr && uniqueDays[0] !== yesterdayStr) {
            res.json({ streakCount: 0 });
            return;
        }

        // Count consecutive days backwards from the most recent update day
        let streak = 1;
        for (let i = 1; i < uniqueDays.length; i++) {
            const prevDateStr = uniqueDays[i - 1];
            const currDateStr = uniqueDays[i];
            
            if (!prevDateStr || !currDateStr) break;

            const prevDate = new Date(prevDateStr);
            const currDate = new Date(currDateStr);
            const diffMs = prevDate.getTime() - currDate.getTime();
            const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                streak++;
            } else {
                break;
            }
        }

        res.json({ streakCount: streak });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
