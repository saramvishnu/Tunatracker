import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import Student from '../models/Student';
import Batch from '../models/Batch';
import ProjectProposal from '../models/ProjectProposal';
import Task from '../models/Task';
import Progress from '../models/Progress';
import Guide from '../models/Guide';
import ReviewMarks from '../models/ReviewMarks';
import { AuthRequest } from '../middleware/authMiddleware';
import { sendEmail } from '../utils/sendEmail';

// 1. Create students
export const createStudent = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password, batchId, guideId } = req.body;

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

        // Add student to batch and optionally update batch guide
        if (batchId) {
            const updateData: any = { $addToSet: { students: student._id } };
            if (guideId) {
                updateData.guide = guideId;
            }
            await Batch.findByIdAndUpdate(batchId, updateData);
        }

        if (student) {
            // Send notification email asynchronously
            const subject = 'TunaTracker Student Account Created';
            const body = `Hello ${name},

Your student account has been created successfully in TunaTracker.

Login Details:
Email: ${email}
Password: ${password}

Please change your password after your first login.`;

            // We don't await this to avoid delaying the response
            sendEmail(email, subject, body);

            res.status(201).json(student);
        } else {
            res.status(400).json({ message: 'Invalid student data' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 1.1 Create guide
export const createGuide = async (req: AuthRequest, res: Response): Promise<void> => {
    const { name, email } = req.body;

    try {
        const guideExists = await Guide.findOne({ email });
        if (guideExists) {
            res.status(400).json({ message: 'Guide already exists' });
            return;
        }

        const guide = await Guide.create({
            name,
            email,
            role: 'guide'
        });

        if (guide) {
            // Send notification email asynchronously
            const subject = 'TunaTracker Guide Registration';
            const body = `Hello ${name},

You have been registered as a guide in TunaTracker.

Your name has been associated with student batches for project guidance.`;

            sendEmail(email, subject, body);

            res.status(201).json({
                _id: guide.id,
                name: guide.name,
                email: guide.email,
                role: guide.role
            });
        } else {
            res.status(400).json({ message: 'Invalid guide data' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Create batches
export const createBatch = async (req: AuthRequest, res: Response): Promise<void> => {
    const { batchName, guideId } = req.body;

    try {
        const batch = await Batch.create({
            batchName,
            createdByHod: req.user?.id,
            students: [],
            guide: guideId || undefined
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
        // Find batches created by this HOD
        const batches = await Batch.find({ createdByHod: req.user?.id } as any);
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
// 8. Get batches created by the authenticated HOD
export const getMyBatches = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const batches = await Batch.find({ createdByHod: req.user?.id } as any)
            .populate('students', 'name email')
            .populate('guide', 'name email');
        res.json(batches);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// 9. Get HOD dashboard statistics
export const getHodDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        // Get batches created by this HOD
        const batches = await Batch.find({ createdByHod: req.user?.id } as any)
            .populate('students', 'name email')
            .populate('guide', 'name email');
        const batchIds = batches.map(b => b._id);

        // Count students across this HOD's batches
        const totalStudents = await Student.countDocuments({ batchId: { $in: batchIds } });

        // Count all guides in the system
        const totalGuides = await Guide.countDocuments({});

        // Count proposals for this HOD's batches
        const totalProposals = await ProjectProposal.countDocuments({ batchId: { $in: batchIds as any } });
        const pendingProposals = await ProjectProposal.countDocuments({ batchId: { $in: batchIds as any }, status: 'pending' });
        const acceptedProposals = await ProjectProposal.countDocuments({ batchId: { $in: batchIds as any }, status: 'accepted' });
        const rejectedProposals = await ProjectProposal.countDocuments({ batchId: { $in: batchIds as any }, status: 'rejected' });

        // Count tasks for this HOD's batches
        const totalTasks = await Task.countDocuments({ batchId: { $in: batchIds as any } });
        const completedTasks = await Task.countDocuments({ batchId: { $in: batchIds as any }, status: 'completed' });
        const inProgressTasks = await Task.countDocuments({ batchId: { $in: batchIds as any }, status: 'in-progress' });
        const pendingTasks = await Task.countDocuments({ batchId: { $in: batchIds as any }, status: 'pending' });

        // Calculate per-batch progress from both tasks and progress records
        const batchProgress = await Promise.all(
            batches.map(async (batch: any) => {
                // Try getting progress from tasks first
                const tasks = await Task.find({ batchId: batch._id });
                let avgProgress = 0;
                
                if (tasks.length > 0) {
                    const sum = tasks.reduce((acc: number, t: any) => acc + (t.progressPercentage || 0), 0);
                    avgProgress = Math.round(sum / tasks.length);
                } else {
                    // Fallback to progress records if no tasks exist
                    const progressRecords = await Progress.find({ batchId: batch._id });
                    if (progressRecords.length > 0) {
                        const sum = progressRecords.reduce((acc: number, p: any) => acc + (p.progress || 0), 0);
                        avgProgress = Math.round(sum / progressRecords.length);
                    }
                }

                return {
                    batchId: batch._id,
                    batchName: batch.batchName,
                    guide: batch.guide,
                    studentCount: batch.students?.length || 0,
                    taskCount: tasks.length || (await Progress.countDocuments({ batchId: batch._id })),
                    avgProgress
                };
            })
        );

        // Recent proposals
        const recentProposals = await ProjectProposal.find({ batchId: { $in: batchIds as any } })
            .populate('batchId', 'batchName')
            .sort({ createdAt: -1 })
            .limit(5);

        // Recent task updates
        const recentTaskUpdates = await Task.find({ 
            batchId: { $in: batchIds as any },
            lastProgressUpdate: { $exists: true, $ne: '' }
        })
            .populate('assignedStudent', 'name')
            .populate('batchId', 'batchName')
            .sort({ updatedAt: -1 })
            .limit(5);

        // Leaderboard: Top contributing students across batches
        const leaderboard = await Progress.aggregate([
            { $match: { batchId: { $in: batchIds } } },
            { $group: {
                _id: { batchId: "$batchId", studentId: "$studentId" },
                totalUpdates: { $sum: 1 },
                avgProgress: { $avg: "$progress" }
            }},
            { $lookup: {
                from: 'students',
                localField: '_id.studentId',
                foreignField: '_id',
                as: 'student'
            }},
            { $lookup: {
                from: 'batches',
                localField: '_id.batchId',
                foreignField: '_id',
                as: 'batch'
            }},
            { $unwind: '$student' },
            { $unwind: '$batch' },
            { $project: {
                studentName: '$student.name',
                batchName: '$batch.batchName',
                totalUpdates: 1,
                avgProgress: { $round: ["$avgProgress", 1] }
            }},
            { $sort: { totalUpdates: -1 } },
            { $limit: 5 }
        ]);

        res.json({
            counts: {
                totalBatches: batches.length,
                totalStudents,
                totalGuides,
                totalProposals,
                totalTasks
            },
            proposals: {
                pending: pendingProposals,
                accepted: acceptedProposals,
                rejected: rejectedProposals
            },
            tasks: {
                completed: completedTasks,
                inProgress: inProgressTasks,
                pending: pendingTasks
            },
            batchProgress,
            recentProposals,
            recentTaskUpdates,
            leaderboard
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllStudents = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const batches = await Batch.find({ createdByHod: req.user?.id } as any);
        const batchIds = batches.map(b => b._id);
        const students = await Student.find({ batchId: { $in: batchIds as any } }, 'name email _id batchId').populate('batchId', 'batchName');
        res.json(students);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllGuides = async (req: Request, res: Response): Promise<void> => {
    try {
        const guides = await Guide.find({}, 'name email _id role');
        res.json(guides);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getGuidesWithBatches = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const guides = await Guide.find({}, 'name email _id role');

        const guidesWithBatches = await Promise.all(
            guides.map(async (guide) => {
                const batches = await Batch.find(
                    { guide: guide._id, createdByHod: req.user?.id } as any,
                    'batchName _id'
                );
                return {
                    _id: guide._id,
                    name: guide.name,
                    email: guide.email,
                    role: guide.role,
                    assignedBatches: batches.map((b) => ({ _id: b._id, batchName: b.batchName }))
                };
            })
        );

        res.json(guidesWithBatches);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteGuide = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    try {
        const guide = await Guide.findByIdAndDelete(id);
        if (!guide) {
            res.status(404).json({ message: 'Guide not found' });
            return;
        }

        // Unset this guide from any batch they were assigned to
        await Batch.updateMany({ guide: id } as any, { $unset: { guide: '' } } as any);

        res.json({ message: 'Guide removed successfully' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const assignGuide = async (req: Request, res: Response): Promise<void> => {
    const { batchId, guideId } = req.body;

    try {
        if (!batchId || !guideId) {
            res.status(400).json({ message: 'Batch ID and Guide ID are required' });
            return;
        }
        
        const batch = await Batch.findByIdAndUpdate(batchId, { guide: guideId }, { new: true }).populate('guide');
        if (!batch) {
            res.status(404).json({ message: 'Batch not found' });
            return;
        }

        res.json(batch);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getBatchProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { batchName } = req.query;
        if (!batchName) {
            res.status(400).json({ message: 'Batch name is required' });
            return;
        }

        const batch = await Batch.findOne({ 
            batchName: batchName as string,
            createdByHod: req.user?.id as any 
        } as any);

        if (!batch) {
            res.status(404).json({ message: 'Batch not found' });
            return;
        }

        const tasks = await Task.find({ batchId: batch._id as any } as any);
        
        let completed = 0;
        let pending = 0;
        let inProgress = 0;
        let totalProgress = 0;

        const categoryProgress: Record<string, { total: number, max: number }> = {};

        tasks.forEach((task: any) => {
            if (task.status === 'completed') completed++;
            else if (task.status === 'pending') pending++;
            else if (task.status === 'in-progress') inProgress++;
            
            const p = task.progressPercentage || 0;
            totalProgress += p;

            const cat = task.category || 'Other';
            if (!categoryProgress[cat]) {
                categoryProgress[cat] = { total: 0, max: 0 };
            }
            categoryProgress[cat].total += p;
            categoryProgress[cat].max += 100;
        });

        const categoryBreakdown = Object.keys(categoryProgress).map(cat => {
            const data = categoryProgress[cat];
            return {
                name: cat,
                value: data ? Math.round((data.total / data.max) * 100) || 0 : 0
            };
        }).filter(cat => cat.value > 0);

        const averageProgress = tasks.length > 0 ? Math.round(totalProgress / tasks.length) : 0;

        res.json({
            batchName: batch.batchName,
            averageProgress: averageProgress,
            tasks: {
                completed,
                pending,
                inProgress
            },
            categoryBreakdown
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// ── Review Marks ──
export const assignOrUpdateMarks = async (req: AuthRequest, res: Response): Promise<void> => {
    const { batchId, marks } = req.body;
    // marks is an array: [{ studentId, review, marks, remarks }]

    try {
        if (!batchId || !marks || !Array.isArray(marks)) {
            res.status(400).json({ message: 'batchId and marks array are required' });
            return;
        }

        const results = await Promise.all(
            marks.map(async (entry: { studentId: string; review: string; marks: number; remarks?: string }) => {
                return ReviewMarks.findOneAndUpdate(
                    { batchId, studentId: entry.studentId, review: entry.review },
                    {
                        batchId,
                        studentId: entry.studentId,
                        review: entry.review,
                        marks: entry.marks,
                        remarks: entry.remarks || '',
                        assignedBy: req.user?.id
                    },
                    { upsert: true, new: true }
                );
            })
        );

        res.status(200).json({ message: 'Marks saved successfully', data: results });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getMarksForBatch = async (req: AuthRequest, res: Response): Promise<void> => {
    const { batchId } = req.params;

    try {
        const marks = await ReviewMarks.find({ batchId } as any)
            .populate('studentId', 'name email')
            .sort({ review: 1 });

        res.json(marks);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllMarks = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const batches = await Batch.find({ createdByHod: req.user?.id } as any);
        const batchIds = batches.map(b => b._id);

        const marks = await ReviewMarks.find({ batchId: { $in: batchIds } } as any)
            .populate('studentId', 'name email')
            .populate('batchId', 'batchName')
            .sort({ batchId: 1, review: 1 });

        res.json(marks);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
