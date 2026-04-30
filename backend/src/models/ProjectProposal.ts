import mongoose, { Document, Schema } from 'mongoose';

export interface IProjectProposal extends Document {
    title: string;
    description: string;
    batchId: mongoose.Types.ObjectId;
    status: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const ProjectProposalSchema: Schema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
}, {
    timestamps: true
});

export default mongoose.model<IProjectProposal>('ProjectProposal', ProjectProposalSchema);
