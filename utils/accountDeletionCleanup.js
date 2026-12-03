const { DeleteObjectsCommand } = require("@aws-sdk/client-s3");
const s3 = require("../config/aws");
const AccountDeletionCleanup = require("../modals/accountDeletionCleanup");

const getOwnedMediaKeys = (values) => {
  const keys = values.flat(Infinity).filter(Boolean).map((value) => {
    const raw = String(value).trim();
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) return null;
    try {
      const key = decodeURIComponent(raw).replace(/^\/+/, "");
      return key.startsWith("fivliaMarket/") ? key : null;
    } catch (error) {
      return null;
    }
  });
  return [...new Set(keys.filter(Boolean))];
};

const processAccountDeletionCleanup = async (job) => {
  const bucket = job.bucket || process.env.AWS_BUCKET_NAME;
  if (!bucket) throw new Error("AWS_BUCKET_NAME is required for media cleanup");

  for (let index = 0; index < job.keys.length; index += 1000) {
    const keys = job.keys.slice(index, index + 1000);
    const response = await s3.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true },
      }),
    );
    if (response.Errors?.length) {
      throw new Error(`Failed to delete ${response.Errors.length} media objects`);
    }
  }

  await AccountDeletionCleanup.deleteOne({ _id: job._id });
};

const retryAccountDeletionCleanup = async () => {
  const jobs = await AccountDeletionCleanup.find().sort({ createdAt: 1 }).limit(25).lean();
  for (const job of jobs) {
    try {
      await processAccountDeletionCleanup(job);
    } catch (error) {
      console.error("Account media cleanup retry failed:", error);
    }
  }
};

module.exports = {
  getOwnedMediaKeys,
  processAccountDeletionCleanup,
  retryAccountDeletionCleanup
};
