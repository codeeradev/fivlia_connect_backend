# Delete Your Own Account API

This endpoint lets a signed-in user permanently delete their own account. It uses the user's login token, not an admin token. The server takes the account ID from that token; the client does not send a user ID.

## Login and token

Use the existing mobile login flow:

1. `POST {{baseUrl}}/login` with `{"mobileNumber":"<user mobile number>"}` to request an OTP.
2. `POST {{baseUrl}}/verify-otp` with `{"mobileNumber":"<user mobile number>","otp":"<received OTP>"}`.
3. Read `token` from the successful verify response. This is the **user token**.

Set `baseUrl` to the backend address reachable from the mobile device, followed by `/fivlia`. For local requests on the backend computer, the default is `http://127.0.0.1:8090/fivlia`.

## Delete request

```http
DELETE {{baseUrl}}/account
Authorization: Bearer <user token>
```

There is no request body, no user ID in the URL, and no `adminSetupKey`.

Successful response (`200`):

```json
{
  "message": "Account deleted successfully"
}
```

After success, clear the local token and cached account data and send the user to the signed-out screen. The old token cannot access the deleted account.

## What deletion removes

The API deletes the user's account, products, banners, ratings they made, ratings on their products, notifications, help forms, and pending OTP records. It removes their product references from other banners. Earnings records remain for financial reporting, but their `userId` is cleared. Uploaded account and listing media is deleted from S3; if that fails, a background job retries hourly.

Database changes run in one MongoDB transaction, so the backend needs a MongoDB deployment that supports transactions.

## Responses

| Status | Meaning | Client action |
| --- | --- | --- |
| `200` | Account deleted | Clear local account data and sign out. |
| `401` | Missing, invalid, or no longer valid user token | Ask the user to sign in again. |
| `404` | Account was not found during deletion | Clear local account data and sign out. |
| `500` | Deletion failed | Keep the account signed in and offer a retry. |

The delete action is permanent. Show a confirmation dialog before sending it and prevent repeated taps while the request is in progress. Use a disposable account for testing.

The existing `DELETE /admin/delete-user/:userId` endpoint remains for administrators and still requires an admin token. It is not the account deletion endpoint for the user app.
