import mongoose, { Document, Schema } from 'mongoose';

export interface IProgress extends Document {
    batchId: mongoose.Types.ObjectId;
    studentId: mongoose.Types.ObjectId;
    workType: 'Frontend' | 'Backend' | 'Database' | 'Testing';
    tag: string;
    description: string;
    progress: number;
    date: Date;
}

const ProgressSchema: Schema = new Schema({
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    workType: { 
        type: String, 
        enum: ['Frontend', 'Backend', 'Database', 'Testing'], 
        required: true 
    },
    tag: { type: String, required: true },
    description: { type: String, required: true },
    progress: { type: Number, required: true, min: 0, max: 100 },
    date: { type: Date, default: Date.now }
}, {
    timestamps: true
});

export default mongoose.model<IProgress>('Progress', ProgressSchema);
