// cron/index.js
const cron = require("node-cron");
const expireProducts = require("../utils/expireDeleteProduct");
const deleteOldProducts = require("../utils/deleteProduct");
const expireBanner = require("../utils/expireBanner");
const expirePlanReminder = require("../utils/expirePlanReminder");
const { retryAccountDeletionCleanup } = require("../utils/accountDeletionCleanup");

// Every day at 12:05 AM
cron.schedule("5 0 * * *", async () => {
  console.log("🕒 Running product maintenance cron");
  await expireProducts();
  await deleteOldProducts();
  await expireBanner();
});

// Every day at 8:00 AM - Send plan expiry reminders
cron.schedule("0 8 * * *", async () => {
  console.log("🔔 Running plan expiry reminder check");
  await expirePlanReminder();
});

// Retry S3 cleanup left pending after a user deletes their account.
cron.schedule("0 * * * *", async () => {
  try {
    await retryAccountDeletionCleanup();
  } catch (error) {
    console.error("Account media cleanup job failed:", error);
  }
});
