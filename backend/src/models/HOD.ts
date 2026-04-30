import mongoose, { Document, Schema } from 'mongoose';

export interface IHOD extends Document {
    name: string;
    email: string;
    password: string;
    department: string;
    role: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const HODSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    department: { type: String, default: 'General' },
    role: { type: String, default: 'hod' },
}, {
    timestamps: true
});

export default mongoose.model<IHOD>('HOD', HODSchema);
