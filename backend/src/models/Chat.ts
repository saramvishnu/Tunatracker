import mongoose, { Schema, Document } from 'mongoose';

export interface IChat extends Document {
    userId: mongoose.Types.ObjectId;
    role: 'user' | 'assistant';
    content: string;
    createdAt: Date;
}

const ChatSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IChat>('Chat', ChatSchema);
