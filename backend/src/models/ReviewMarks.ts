import mongoose, { Document, Schema } from 'mongoose';

export interface IReviewMarks extends Document {
    batchId: mongoose.Types.ObjectId;
    studentId: mongoose.Types.ObjectId;
    review: 'review1' | 'review2' | 'review3';
    marks: number;
    remarks?: string;
    assignedBy: mongoose.Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

const ReviewMarksSchema: Schema = new Schema({
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    review: { type: String, enum: ['review1', 'review2', 'review3'], required: true },
    marks: { type: Number, required: true, min: 0, max: 100 },
    remarks: { type: String, default: '' },
    assignedBy: { type: Schema.Types.ObjectId, ref: 'HOD', required: true },
}, {
    timestamps: true
});

// Ensure one mark entry per student per review stage
ReviewMarksSchema.index({ batchId: 1, studentId: 1, review: 1 }, { unique: true });

export default mongoose.model<IReviewMarks>('ReviewMarks', ReviewMarksSchema);
