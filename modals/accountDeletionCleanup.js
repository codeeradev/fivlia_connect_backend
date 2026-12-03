const mongoose = require("mongoose");

const accountDeletionCleanupSchema = new mongoose.Schema(
  {
    bucket: String,
    keys: [String],
  },
  { timestamps: true },
);

module.exports = mongoose.model("account_deletion_cleanup", accountDeletionCleanupSchema);
