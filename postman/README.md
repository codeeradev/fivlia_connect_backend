# Test the admin and user flow in Postman

1. Ensure the MongoDB server in `Backend/.env` is reachable, then run `npm ci` and `npm start` from `Backend`.
2. Import `Add-Delete-User.postman_collection.json` into Postman.
3. Open the collection's **Variables** tab. Copy `ADMIN_SETUP_KEY` from your local `Backend/.env` into `adminSetupKey`. Enter a new `adminEmail` and an `adminPassword` of at least 12 characters. Save the collection.
4. Send **Create Admin** once. It should return `201`. If an admin is already configured, it returns `409`; continue with the existing credentials.
5. Send **Admin Login**. The response token is saved as `adminToken`.
6. Send **Add New User**. Change the example mobile number or email if already used. The new `userId` is saved automatically.
7. Send **Delete User**. It uses the saved `userId`.

Keep `adminSetupKey`, `adminPassword`, and `adminToken` private. The imported collection leaves them blank. The delete endpoint returns `409` when the user has related records.

## Test user self deletion

Import `Self-Delete-Account.postman_collection.json`. Set `userMobileNumber` in its collection variables, run **User Login - Send OTP**, enter the received `otp`, run **Verify OTP - Save User Token**, then run **Delete My Account**. The collection saves `userToken` automatically. If you already have a user token from the app, set `userToken` directly and run only **Delete My Account**. Use a disposable account because deletion is permanent. No admin token or user ID is needed.
