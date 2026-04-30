import { Request, Response } from 'express';
import Notification from '../models/Notification';
import Student from '../models/Student';

export const sendNotification = async (req: Request, res: Response) => {
    try {
        const { title, message, targetType, targetId } = req.body;
        const createdBy = (req as any).user.id;

        let students: any[] = [];
        let targetBatchId: any = undefined;
        let targetStudentId: any = undefined;

        if (targetType === 'all') {
            students = await Student.find({}, '_id');
        } else if (targetType === 'batch') {
            if (!targetId) return res.status(400).json({ message: 'Batch ID required' });
            targetBatchId = targetId;
            students = await Student.find({ batchId: targetId }, '_id');
        } else if (targetType === 'student') {
            if (!targetId) return res.status(400).json({ message: 'Student ID required' });
            targetStudentId = targetId;
            students = [{ _id: targetId }];
        } else {
            return res.status(400).json({ message: 'Invalid targetType' });
        }

        if (students.length === 0) {
            return res.status(404).json({ message: 'No students found for this target' });
        }

        const notifications = students.map(student => ({
            title,
            message,
            createdBy,
            targetBatchId,
            targetStudentId,
            studentId: student._id,
            isRead: false
        }));

        await Notification.insertMany(notifications);
        return res.status(201).json({ message: 'Notifications sent successfully' });
    } catch (error) {
        console.error('Send Notification Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const getMyNotifications = async (req: Request, res: Response) => {
    try {
        const studentId = (req as any).user.id;
        const notifications = await Notification.find({ studentId }).sort({ createdAt: -1 });
        return res.json(notifications);
    } catch (error) {
        console.error('Get Notifications Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const markAsRead = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const studentId = (req as any).user.id;
        
        const notification = await Notification.findOneAndUpdate(
            { _id: id, studentId } as any,
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        return res.json({ message: 'Marked as read', notification });
    } catch (error) {
        console.error('Mark Read Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const deleteNotification = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = (req as any).user.id;
        const role = (req as any).user.role;

        let query: any = { _id: id };
        
        // If student, they can only delete notifications assigned to them
        if (role === 'student') {
            query.studentId = userId;
        } 
        // Admin or HOD can delete any notification they created or any notification if they are admin
        else if (role === 'hod') {
            query.createdBy = userId;
        }

        const notification = await Notification.findOneAndDelete(query);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found or unauthorized' });
        }

        return res.json({ message: 'Notification deleted successfully' });
    } catch (error) {
        console.error('Delete Notification Error:', error);
        return res.status(500).json({ message: 'Server error' });
    }
};

