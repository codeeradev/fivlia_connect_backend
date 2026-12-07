# Fivlia Market backend

## Run locally

Use Node.js 20 or newer and a running MongoDB instance. From `Backend`:

```bash
npm ci
npm start
```

For automatic restarts during development, use `npm run dev`.

This workspace has a local `.env` with a MongoDB URI and generated `JWT_SECRET` and `ADMIN_SETUP_KEY` values. Ensure the database in `MONGO_URI` is reachable, or set it to a local MongoDB instance. For a fresh checkout, copy `.env.example` to `.env` and replace both sample secrets. The API listens on `http://127.0.0.1:8090` by default; `GET /` is a simple startup check. Routes are available both under `/fivlia` and at `/`.

To create the first admin and test the add/delete user flow, import `postman/Add-Delete-User.postman_collection.json` and follow `postman/README.md`. Admin creation requires the `ADMIN_SETUP_KEY` from your local `.env` and succeeds only while no admin credentials are configured. Admin login returns the token used by the other requests.

For user self deletion, use `DELETE /fivlia/account` with the user token returned by OTP verification. It removes the user's account and content without an admin token. See `SELF_DELETE_ACCOUNT_API.md` and `postman/Self-Delete-Account.postman_collection.json`.

## Mobile developer OTP testing

Set `ENABLE_DEV_FIXED_OTP=true` in the environment of the API server being tested, then restart that server. This flag works regardless of `NODE_ENV`, so a deployed server must be configured separately from the local `.env`. For the existing user account with mobile number `8708933594` (or the same number stored with `+91`), each successful `POST /login` request creates the OTP `123456` without calling the SMS provider. The same test behavior applies after `POST /register` creates that account. Verify it through the normal `POST /verify-otp` endpoint within five minutes. If the flag is off, these test-number requests return HTTP 503 instead of sending an SMS. All other numbers receive random OTPs through the normal SMS flow. Use a dedicated test account and turn the flag off after live testing because its login code is publicly known.

S3 settings are needed for image upload and image validation routes. Firebase service account credentials are needed for push notifications. SMS sending also needs API credentials in the admin settings stored in MongoDB. Fill these in before using the corresponding features.

The local `.env` is ignored by Git. Keep credentials there and do not commit them.
