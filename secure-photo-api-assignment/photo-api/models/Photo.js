import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  imageUrl: { type: String, required: true },
  cloudinaryPublicId: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Photo', photoSchema);
