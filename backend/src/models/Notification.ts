import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
    title: string;
    message: string;
    createdBy: mongoose.Types.ObjectId;
    targetBatchId?: mongoose.Types.ObjectId;
    targetStudentId?: mongoose.Types.ObjectId;
    studentId: mongoose.Types.ObjectId;
    isRead: boolean;
    createdAt: Date;
}

const notificationSchema = new Schema({
    title: { type: String, required: true },
    message: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, required: true },
    targetBatchId: { type: Schema.Types.ObjectId, ref: 'Batch' },
    targetStudentId: { type: Schema.Types.ObjectId, ref: 'Student' },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    isRead: { type: Boolean, default: false }
}, {
    timestamps: true
});

export default mongoose.model<INotification>('Notification', notificationSchema);
