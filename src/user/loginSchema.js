import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, maxlength: 64 },
  passwordHash: { type: String, required: true, select: false }
}, { strict: 'throw' });

export default mongoose.model('User', userSchema);
