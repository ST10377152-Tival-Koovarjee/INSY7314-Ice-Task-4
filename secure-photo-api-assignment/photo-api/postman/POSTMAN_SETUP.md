# Postman setup

Import `SecurePhotoAPI.postman_collection.json` into Postman.

Before testing, run the server and make sure the admin account has been created with `npm run seed:admin`.

For requests 15 and 18, choose an image file in the `image` form-data field before sending. Postman does not portable-reference a user's local binary file when a collection is exported, so the field is intentionally left with an empty file source.

Run the requests in order because the tests save JWTs and MongoDB IDs into collection variables.
