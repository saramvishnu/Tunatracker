import { Request, Response } from 'express';
import Student from '../models/Student';
import Batch from '../models/Batch';
import ProjectProposal from '../models/ProjectProposal';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/authMiddleware';

// 1. View batch members
export const getBatchMembers = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const student = await Student.findById(req.user?.id);
        if (!student || !student.batchId) {
            res.status(400).json({ message: 'Student is not assigned to any batch' });
            return;
        }

        const members = await Student.find({ batchId: student.batchId }).select('-password');
        const batch = await Batch.findById(student.batchId).populate('guide', 'name email');
        
        res.json({ 
            members, 
            batchId: student.batchId,
            guide: batch?.guide 
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Submit project proposal
export const submitProposal = async (req: AuthRequest, res: Response): Promise<void> => {
    const { title, description } = req.body;

    try {
        const student = await Student.findById(req.user?.id);
        if (!student || !student.batchId) {
            res.status(400).json({ message: 'Student is not assigned to any batch' });
            return;
        }

        const proposal = await ProjectProposal.create({
            title,
            description,
            batchId: student.batchId,
            status: 'pending'
        });

        res.status(201).json(proposal);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Create tasks after proposal approval
export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
    const { title, description, assignedStudentId, category } = req.body;

    try {
        const student = await Student.findById(req.user?.id);
        if (!student || !student.batchId) {
            res.status(400).json({ message: 'Student is not assigned to any batch' });
            return;
        }

        // Check if there is an approved proposal for this batch
        const approvedProposal = await ProjectProposal.findOne({
            batchId: student.batchId,
            status: 'accepted'
        });

        if (!approvedProposal) {
            res.status(403).json({ message: 'Project proposal must be accepted before creating tasks' });
            return;
        }

        const task = await Task.create({
            title,
            description,
            assignedStudent: assignedStudentId || req.user?.id,
            batchId: student.batchId,
            progressPercentage: 0,
            status: 'pending',
            category: category || 'Other'
        } as any);

        res.status(201).json(task);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 4. Assign tasks to batch members
export const assignTask = async (req: AuthRequest, res: Response): Promise<void> => {
    const { taskId, assignedStudentId } = req.body;

    try {
        const task = await Task.findById(taskId);
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }

        // Verify student is assigning task within their own batch
        const student = await Student.findById(req.user?.id);
        if (task.batchId.toString() !== student?.batchId?.toString()) {
            res.status(403).json({ message: 'Not authorized to assign tasks for another batch' });
            return;
        }

        task.assignedStudent = assignedStudentId as any;
        await task.save();

        res.json(task);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 5. Update task progress
export const updateTaskProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    const { taskId, progressPercentage, status, lastProgressUpdate } = req.body;

    try {
        const task = await Task.findById(taskId);
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }

        // Check authorization: only the assigned student should update progress
        if (task.assignedStudent.toString() !== req.user?.id) {
            res.status(403).json({ message: 'Only the assigned student can update this task' });
            return;
        }

        if (progressPercentage !== undefined) task.progressPercentage = progressPercentage;
        if (status) task.status = status;
        if (lastProgressUpdate) task.lastProgressUpdate = lastProgressUpdate;

        await task.save();

        res.json(task);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
// 6. Get tasks assigned to the current student
export const getMyTasks = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const tasks = await Task.find({ assignedStudent: req.user?.id } as any);
        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 7. Get student dashboard statistics
export const getDashboardData = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const student = await Student.findById(req.user?.id).populate({
            path: 'batchId',
            select: 'batchName guide',
            populate: {
                path: 'guide',
                select: 'name email'
            }
        });
        if (!student || !student.batchId) {
            res.status(400).json({ message: 'Student is not assigned to any batch' });
            return;
        }

        const batch: any = student.batchId;

        // Get the most recent proposal
        const proposal = await ProjectProposal.findOne({ batchId: batch._id }).sort({ _id: -1 });
        
        // Get all tasks for the batch to calculate overall progress
        const batchTasks = await Task.find({ batchId: batch._id });
        
        let totalProgress = 0;
        if (batchTasks.length > 0) {
            const sum = batchTasks.reduce((acc, task) => acc + (task.progressPercentage || 0), 0);
            totalProgress = Math.round(sum / batchTasks.length);
        }

        // Get student's pending tasks
        const myPendingTasks = await Task.find({ 
            assignedStudent: student._id, 
            status: { $ne: 'completed' } 
        });

        res.json({
            proposal,
            totalProgress,
            myPendingTasks,
            batchId: batch._id,
            batchName: batch.batchName,
            guide: batch.guide
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
