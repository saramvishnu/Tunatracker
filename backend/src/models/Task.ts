import mongoose, { Document, Schema } from 'mongoose';

export interface ITask extends Document {
    title: string;
    description: string;
    assignedStudent: mongoose.Types.ObjectId;
    batchId: mongoose.Types.ObjectId;
    progressPercentage: number;
    status: string;
    lastProgressUpdate?: string;
    category?: string;
}

const TaskSchema: Schema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    assignedStudent: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    progressPercentage: { type: Number, default: 0, min: 0, max: 100 },
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
    lastProgressUpdate: { type: String },
    category: { type: String, default: 'Other' },
}, {
    timestamps: true
});

export default mongoose.model<ITask>('Task', TaskSchema);
