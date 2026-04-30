import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import Student from '../models/Student';
import Batch from '../models/Batch';
import ProjectProposal from '../models/ProjectProposal';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/authMiddleware';

// 1. Create students
export const createStudent = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password, batchId } = req.body;

    try {
        const studentExists = await Student.findOne({ email });
        if (studentExists) {
            res.status(400).json({ message: 'Student already exists' });
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const student = await Student.create({
            name,
            email,
            password: hashedPassword,
            batchId,
            role: 'student'
        });

        // Add student to batch if batchId is provided
        if (batchId) {
            await Batch.findByIdAndUpdate(batchId, {
                $addToSet: { students: student._id }
            });
        }

        res.status(201).json(student);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Create batches
export const createBatch = async (req: AuthRequest, res: Response): Promise<void> => {
    const { batchName } = req.body;

    try {
        const batch = await Batch.create({
            batchName,
            createdByMentor: req.user?.id,
            students: []
        } as any);

        res.status(201).json(batch);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Assign students to batches
export const addStudentToBatch = async (req: Request, res: Response): Promise<void> => {
    const { studentId, batchId } = req.body;

    try {
        const student = await Student.findByIdAndUpdate(studentId, { batchId }, { new: true });
        const batch = await Batch.findByIdAndUpdate(batchId, {
            $addToSet: { students: studentId }
        }, { new: true });

        res.json({ student, batch });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 4. View project proposals
export const getProposals = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        // Find batches created by this Mentor
        const batches = await Batch.find({ createdByMentor: req.user?.id } as any);
        const batchIds = batches.map(b => b._id);

        // Find proposals for those batches
        const proposals = await ProjectProposal.find({ batchId: { $in: batchIds as any } } as any).populate('batchId');

        res.json(proposals);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 5. Accept or reject proposals
export const updateProposalStatus = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
        res.status(400).json({ message: 'Invalid status' });
        return;
    }

    try {
        const proposal = await ProjectProposal.findByIdAndUpdate(id, { status }, { new: true });
        if (!proposal) {
            res.status(404).json({ message: 'Proposal not found' });
            return;
        }
        res.json(proposal);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 6. View tasks created by a batch
export const getBatchTasks = async (req: Request, res: Response): Promise<void> => {
    const { batchId } = req.params;

    try {
        const tasks = await Task.find({ batchId: batchId as any } as any).populate('assignedStudent');
        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 7. Monitor task progress
export const getBatchStatistics = async (req: Request, res: Response): Promise<void> => {
    const { batchId } = req.params;

    try {
        const tasks = await Task.find({ batchId: batchId as any } as any);
        const totalProgress = tasks.reduce((acc, task) => acc + task.progressPercentage, 0);
        const averageProgress = tasks.length > 0 ? totalProgress / tasks.length : 0;

        res.json({
            batchId,
            totalTasks: tasks.length,
            averageProgress: averageProgress.toFixed(2),
            tasks
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
// 8. Get batches created by the authenticated Mentor
export const getMyBatches = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const batches = await Batch.find({ createdByMentor: req.user?.id } as any);
        res.json(batches);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
