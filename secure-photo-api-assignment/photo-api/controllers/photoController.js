import mongoose from 'mongoose';
import Photo from '../models/Photo.js';
import { streamUpload, deleteFromCloudinary } from '../config/cloudinary.js';

const photoResponse = (photo) => ({
  _id: photo._id,
  title: photo.title,
  description: photo.description,
  imageUrl: photo.imageUrl,
  cloudinaryPublicId: photo.cloudinaryPublicId,
  owner: photo.owner,
  createdAt: photo.createdAt,
  updatedAt: photo.updatedAt
});

export const getPhotos = async (req, res, next) => {
  try { const photos = await Photo.find().populate('owner', '_id username email role').sort({ createdAt: -1 }); res.json({ count: photos.length, photos: photos.map(photoResponse) }); } catch (e) { next(e); }
};
export const getAllPhotos = getPhotos;

export const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'An image file is required.' });
    const { title, description = '' } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Photo title is required.' });
    const result = await streamUpload(req.file.buffer);
    const photo = await Photo.create({ title: title.trim(), description: String(description).trim(), imageUrl: result.secure_url, cloudinaryPublicId: result.public_id, owner: req.user.id });
    await photo.populate('owner', '_id username email role');
    res.status(201).json({ message: 'Photo uploaded successfully.', photo: photoResponse(photo) });
  } catch (e) { next(e); }
};

export const updatePhoto = async (req, res, next) => {
  try {
    const { photoId } = req.params;
    if (!mongoose.isValidObjectId(photoId)) return res.status(400).json({ message: 'Invalid photo ID.' });
    const photo = await Photo.findById(photoId);
    if (!photo) return res.status(404).json({ message: 'Photo not found.' });
    const allowed = photo.owner.toString() === req.user.id || req.user.role === 'admin';
    if (!allowed) return res.status(403).json({ message: 'You may only update photos you own.' });
    const { title, description } = req.body;
    if (title !== undefined) { const value = String(title).trim(); if (!value) return res.status(400).json({ message: 'Title cannot be empty.' }); photo.title = value; }
    if (description !== undefined) photo.description = String(description).trim();
    let oldPublicId = null;
    if (req.file) { const result = await streamUpload(req.file.buffer); oldPublicId = photo.cloudinaryPublicId; photo.imageUrl = result.secure_url; photo.cloudinaryPublicId = result.public_id; }
    await photo.save(); await photo.populate('owner', '_id username email role');
    if (oldPublicId) { try { await deleteFromCloudinary(oldPublicId); } catch (e) { console.error(`Failed to delete old Cloudinary image: ${e.message}`); } }
    res.json({ message: 'Photo updated successfully.', photo: photoResponse(photo) });
  } catch (e) { next(e); }
};

export const deletePhoto = async (req, res, next) => {
  try {
    const { photoId } = req.params;
    if (!mongoose.isValidObjectId(photoId)) return res.status(400).json({ message: 'Invalid photo ID.' });
    const photo = await Photo.findById(photoId);
    if (!photo) return res.status(404).json({ message: 'Photo not found.' });
    const allowed = photo.owner.toString() === req.user.id || req.user.role === 'admin';
    if (!allowed) return res.status(403).json({ message: 'You may only delete photos you own.' });
    await photo.deleteOne();
    try { await deleteFromCloudinary(photo.cloudinaryPublicId); } catch (e) { console.error(`Failed to delete Cloudinary image: ${e.message}`); }
    res.json({ message: 'Photo deleted successfully.' });
  } catch (e) { next(e); }
};
