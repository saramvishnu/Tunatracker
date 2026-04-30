import mongoose, { Document, Schema } from 'mongoose';

export interface IStudent extends Document {
    name: string;
    email: string;
    password: string;
    batchId: mongoose.Types.ObjectId;
    role: string;
}

const StudentSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    role: { type: String, default: 'student' },
}, {
    timestamps: true
});

export default mongoose.model<IStudent>('Student', StudentSchema);
