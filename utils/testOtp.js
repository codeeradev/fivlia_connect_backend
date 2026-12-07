const { randomInt } = require("node:crypto");

const TEST_MOBILE_NUMBER = "8708933594";
const TEST_OTP = "123456";

const isTestMobileNumber = (mobileNumber) => {
  const mobile = String(mobileNumber ?? "").trim();
  return mobile === TEST_MOBILE_NUMBER || mobile === `+91${TEST_MOBILE_NUMBER}`;
};

const isFixedTestOtpMobile = (mobileNumber) =>
  process.env.ENABLE_DEV_FIXED_OTP === "true" && isTestMobileNumber(mobileNumber);

const generateRandomOtp = () => {
  let otp;
  do {
    otp = String(randomInt(100000, 1000000));
  } while (otp === TEST_OTP);
  return otp;
};

module.exports = { TEST_OTP, isTestMobileNumber, isFixedTestOtpMobile, generateRandomOtp };
