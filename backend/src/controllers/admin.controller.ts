import { Request, Response } from 'express';
import HOD from '../models/HOD';
import Student from '../models/Student';
import Batch from '../models/Batch';
import ProjectProposal from '../models/ProjectProposal';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/authMiddleware';

// Get all HODs
export const getAllHODs = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const hods = await HOD.find({}).select('-password').sort({ createdAt: -1 });
        res.json(hods);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Delete an HOD
export const deleteHOD = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const hod = await HOD.findById(req.params.id);
        if (!hod) {
            res.status(404).json({ message: 'HOD not found' });
            return;
        }
        await HOD.findByIdAndDelete(req.params.id);
        res.json({ message: 'HOD removed successfully' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get admin dashboard statistics / reports
export const getAdminStats = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const totalHODs = await HOD.countDocuments();
        const totalStudents = await Student.countDocuments();
        const totalBatches = await Batch.countDocuments();
        const totalProposals = await ProjectProposal.countDocuments();
        const totalTasks = await Task.countDocuments();

        const pendingProposals = await ProjectProposal.countDocuments({ status: 'pending' });
        const acceptedProposals = await ProjectProposal.countDocuments({ status: 'accepted' });
        const rejectedProposals = await ProjectProposal.countDocuments({ status: 'rejected' });

        const completedTasks = await Task.countDocuments({ status: 'completed' });
        const inProgressTasks = await Task.countDocuments({ status: 'in-progress' });
        const pendingTasks = await Task.countDocuments({ status: 'pending' });

        // Recent HODs
        const recentHODs = await HOD.find({}).select('-password').sort({ createdAt: -1 }).limit(5);

        // Recent batches
        const recentBatches = await Batch.find({})
            .populate('createdByHod', 'name email')
            .sort({ createdAt: -1 })
            .limit(5);

        // Recent proposals
        const recentProposals = await ProjectProposal.find({})
            .populate('batchId', 'batchName')
            .sort({ createdAt: -1 })
            .limit(5);

        // Calculate Batch-wise progress
        const batchProgress = await Task.aggregate([
            {
                $group: {
                    _id: "$batchId",
                    avgProgress: { $avg: "$progressPercentage" },
                    taskCount: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: "batches",
                    localField: "_id",
                    foreignField: "_id",
                    as: "batchInfo"
                }
            },
            { $unwind: "$batchInfo" },
            {
                $project: {
                    batchId: "$_id",
                    batchName: "$batchInfo.batchName",
                    avgProgress: { $round: ["$avgProgress", 0] },
                    taskCount: 1
                }
            },
            { $sort: { batchName: 1 } }
        ]);

        // Calculate Work Type Distribution
        const workTypeDistribution = await Task.aggregate([
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    name: "$_id",
                    value: "$count",
                    _id: 0
                }
            }
        ]);

        // Calculate Overall System Progress
        const overallProgress = batchProgress.length > 0 
            ? Math.round(batchProgress.reduce((acc, b) => acc + b.avgProgress, 0) / batchProgress.length)
            : 0;

        // HOD Overview (Batches count and progress)
        const hods = await HOD.find({}).select('name email department');
        const hodOverview = await Promise.all(hods.map(async (hod) => {
            const hodBatches = await Batch.find({ createdByHod: hod._id });
            const batchIds = hodBatches.map(b => b._id);
            
            const stats = await Task.aggregate([
                { $match: { batchId: { $in: batchIds } } },
                {
                    $group: {
                        _id: null,
                        avgProgress: { $avg: "$progressPercentage" }
                    }
                }
            ]);

            return {
                _id: hod._id,
                name: hod.name,
                email: hod.email,
                department: hod.department,
                batchCount: hodBatches.length,
                overallProgress: stats.length > 0 ? Math.round(stats[0].avgProgress) : 0
            };
        }));

        // System-wide Recent Activity (Simplified timeline)
        const activityHODs = (await HOD.find({}).sort({ createdAt: -1 }).limit(3)).map(h => ({
            type: 'HOD',
            message: `New HOD ${h.name} added to ${h.department} Department`,
            time: h.createdAt || new Date(),
            color: '#4f46e5'
        }));

        const activityBatches = (await Batch.find({}).sort({ createdAt: -1 }).limit(3)).map(b => ({
            type: 'Batch',
            message: `New Batch ${b.batchName} created`,
            time: b.createdAt || new Date(),
            color: '#f59e0b'
        }));

        const activityProposals = (await ProjectProposal.find({ status: 'accepted' }).sort({ updatedAt: -1 }).limit(3)).map(p => ({
            type: 'Proposal',
            message: `Proposal "${p.title}" was accepted`,
            time: p.updatedAt || new Date(),
            color: '#10b981'
        }));

        const recentActivities = [...activityHODs, ...activityBatches, ...activityProposals]
            .sort((a, b) => new Date(b.time as Date).getTime() - new Date(a.time as Date).getTime())
            .slice(0, 8);

        res.json({
            counts: {
                totalHODs,
                totalStudents,
                totalBatches,
                totalProposals,
                totalTasks,
                overallProgress
            },
            proposals: {
                pending: pendingProposals,
                accepted: acceptedProposals,
                rejected: rejectedProposals,
            },
            tasks: {
                completed: completedTasks,
                inProgress: inProgressTasks,
                pending: pendingTasks,
            },
            batchProgress,
            workTypeDistribution,
            hodOverview,
            recentActivities,
            recentHODs,
            recentBatches,
            recentProposals,
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
