import mongoose from 'mongoose';
import User from '../models/User.js';
import Photo from '../models/Photo.js';
import { deleteFromCloudinary } from '../config/cloudinary.js';

const publicUser = (user) => ({ _id: user._id, username: user.username, email: user.email, role: user.role, createdAt: user.createdAt, updatedAt: user.updatedAt });

export const getMe = async (req, res, next) => {
  try { const user = await User.findById(req.user.id); if (!user) return res.status(404).json({ message: 'User not found.' }); res.json({ user: publicUser(user) }); } catch (e) { next(e); }
};

export const updateMe = async (req, res, next) => {
  try {
    const { username, email } = req.body;
    if (username === undefined && email === undefined) return res.status(400).json({ message: 'Provide username and/or email to update.' });
    const updates = {};
    if (username !== undefined) { const value = String(username).trim(); if (value.length < 2) return res.status(400).json({ message: 'Username is too short.' }); updates.username = value; }
    if (email !== undefined) {
      const value = String(email).trim().toLowerCase();
      if (await User.findOne({ email: value, _id: { $ne: req.user.id } })) return res.status(409).json({ message: 'That email address is already in use.' });
      updates.email = value;
    }
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'Profile updated successfully.', user: publicUser(user) });
  } catch (e) { next(e); }
};

export const getAllUsers = async (req, res, next) => {
  try { const users = await User.find().select('-password').sort({ createdAt: -1 }); res.json({ count: users.length, users }); } catch (e) { next(e); }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) return res.status(400).json({ message: 'Invalid user ID.' });
    if (userId === req.user.id) return res.status(400).json({ message: 'An administrator cannot delete their own account through this route.' });
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const photos = await Photo.find({ owner: user._id });
    for (const photo of photos) { try { await deleteFromCloudinary(photo.cloudinaryPublicId); } catch (e) { console.error(e.message); } }
    await Photo.deleteMany({ owner: user._id });
    await user.deleteOne();
    res.json({ message: 'User account deleted successfully.' });
  } catch (e) { next(e); }
};

export const promoteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) return res.status(400).json({ message: 'Invalid user ID.' });
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role === 'admin') return res.status(400).json({ message: 'User is already an administrator.' });
    user.role = 'admin'; await user.save();
    res.json({ message: 'User promoted to administrator.', user: publicUser(user) });
  } catch (e) { next(e); }
};

export const demoteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) return res.status(400).json({ message: 'Invalid user ID.' });
    if (userId === req.user.id) return res.status(400).json({ message: 'An administrator cannot demote their own account through this route.' });
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role === 'user') return res.status(400).json({ message: 'User is already a normal user.' });
    user.role = 'user'; await user.save();
    res.json({ message: 'Administrator demoted to normal user.', user: publicUser(user) });
  } catch (e) { next(e); }
};
