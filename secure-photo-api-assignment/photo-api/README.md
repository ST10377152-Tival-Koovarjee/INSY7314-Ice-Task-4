# Secure Photo API

Complete backend for the photo-storing REST API assignment.

## Stack

Node.js, Express, MongoDB, Mongoose, JSON Web Tokens, Multer and Cloudinary.

## Setup

1. Install Node.js.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add MongoDB and Cloudinary credentials.
5. Run `npm run seed:admin` to create the first administrator.
6. Run `npm run dev`.
7. Import `postman/SecurePhotoAPI.postman_collection.json` into Postman.

Never commit `.env` to GitHub.

## Required routes

- POST `/api/auth/signup`
- POST `/api/auth/login`
- GET `/api/users/me`
- PUT `/api/users/me`
- GET `/api/users`
- DELETE `/api/users/:userId`
- PUT `/api/users/:userId/promote`
- PUT `/api/users/:userId/demote`
- GET `/api/photos`
- GET `/api/photos/all`
- POST `/api/photos`
- PUT `/api/photos/:photoId`
- DELETE `/api/photos/:photoId`

## Uploads

Photo upload uses `multipart/form-data` with `image`, `title` and optional `description`. Multer stores the image in memory and the supplied Cloudinary helper uploads it into the `securephoto` folder.

When an image is replaced, the new Cloudinary asset is uploaded before the old asset is deleted.

## Postman

The collection includes tests for all required routes and additional authentication/authorisation failure cases. For upload requests, select an image file in Postman for the `image` form-data field before sending.
