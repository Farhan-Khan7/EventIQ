import "dotenv/config";

const requiredEnv = [
  "MONGO_URI",
  "PORT",
  "JWT_SECRET"
];

const missing = requiredEnv.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing env variables: ${missing.join(", ")}. Check your .env file.`);
  process.exit(1);
}

const env = {
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASS: process.env.EMAIL_PASS,
  PORT: process.env.PORT || 5000,
};

export default env;