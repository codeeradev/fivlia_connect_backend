# Delete User API for the Admin Mobile App

For a signed-in user deleting their own account, use `DELETE /account` with the user's token. See `SELF_DELETE_ACCOUNT_API.md`. The endpoint below is only for administrators deleting another user.

Use this endpoint to permanently delete a user from the admin app. It requires an admin login token. A normal user token cannot call it. The API refuses deletion when the user has related records.

## Base URL

Set `baseUrl` to the backend address reachable from the mobile device, followed by `/fivlia`.

```text
https://YOUR_BACKEND_HOST/fivlia
```

For a backend running on the same computer, the default is `http://127.0.0.1:8090/fivlia`. A physical phone cannot use that computer's `127.0.0.1` address.

## Get an Admin Token

```http
POST {{baseUrl}}/admin/login
Content-Type: application/json
```

```json
{
  "email": "<admin email>",
  "password": "<admin password>"
}
```

A successful response has status `200` and includes a `token` field. Send that token in the delete request. The token expires after one day. Supply admin credentials securely; do not bundle them in the mobile app.

## Delete a User

```http
DELETE {{baseUrl}}/admin/delete-user/{userId}
Authorization: Bearer <admin token>
```

`userId` is the user's MongoDB ObjectId. The request has no body. Example:

```http
DELETE https://YOUR_BACKEND_HOST/fivlia/admin/delete-user/507f1f77bcf86cd799439011
Authorization: Bearer eyJ...
```

Successful response (`200`):

```json
{
  "message": "User deleted successfully",
  "userId": "507f1f77bcf86cd799439011"
}
```

## Error Responses

| Status | Meaning | Example response |
| --- | --- | --- |
| `400` | Invalid user ID | `{"message":"Invalid user id"}` |
| `401` | Admin token missing, invalid, expired, or session invalid | `{"message":"Admin token is required"}` or `{"message":"Invalid admin token"}` |
| `403` | Token is valid but does not have the admin role | `{"message":"Admin access required"}` |
| `404` | User does not exist | `{"message":"User not found"}` |
| `409` | User has related records and was not deleted | See example below |
| `500` | Server error | `{"message":"Failed to delete user"}` |

Example `409` response:

```json
{
  "message": "User has related records and cannot be deleted",
  "relatedRecords": ["products", "ratings"]
}
```

The API checks products, banners, ratings, notifications, help forms, and earnings. If any exist, it leaves the user intact. Show the `409` message to the admin; retrying the same request will not remove those records.

## Mobile App Handling

Ask the admin to confirm before sending the request. On `200`, remove the user from the displayed list. On `401`, prompt for admin login again. On `409`, show the server message and keep the user visible. This endpoint is for an admin app; customer self deletion requires a separate API.
