import mongoose, { Document, Schema } from 'mongoose';

export interface IBatch extends Document {
    batchName: string;
    students: mongoose.Types.ObjectId[];
    guide?: mongoose.Types.ObjectId;
    createdByHod: mongoose.Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

const BatchSchema: Schema = new Schema({
    batchName: { type: String, required: true, unique: true },
    students: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
    guide: { type: Schema.Types.ObjectId, ref: 'Guide' },
    createdByHod: { type: Schema.Types.ObjectId, ref: 'HOD', required: true },
}, {
    timestamps: true
});

export default mongoose.model<IBatch>('Batch', BatchSchema);
