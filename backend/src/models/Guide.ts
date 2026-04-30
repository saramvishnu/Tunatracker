import mongoose, { Document, Schema } from 'mongoose';

export interface IGuide extends Document {
    name: string;
    email: string;
    password?: string;
    role: string;
}

const GuideSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    role: { type: String, default: 'guide' },
}, {
    timestamps: true
});

export default mongoose.model<IGuide>('Guide', GuideSchema);
