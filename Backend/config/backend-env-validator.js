// Backend/config/envValidator.js
// Validates all required environment variables on startup

const REQUIRED_VARS = {
  development: ['MONGODB_URL', 'JWT_SECRET'],
  production: [
    'MONGODB_URL',
    'JWT_SECRET',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'RAZORPAY_KEY_ID',
    'RAZORPAY_SECRET',
    'FRONTEND_URL',
    'NODE_ENV',
  ],
};

const OPTIONAL_VARS = [
  'MAIL_HOST',
  'MAIL_USER',
  'MAIL_PASS',
  'MAIL_FROM',
  'LOG_LEVEL',
  'SENTRY_DSN',
];

function validateEnv() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const required = REQUIRED_VARS[nodeEnv] || REQUIRED_VARS.development;
  const missing = [];
  const empty = [];

  // Check required variables
  required.forEach((variable) => {
    if (!process.env[variable]) {
      missing.push(variable);
    } else if (
      process.env[variable].trim() === '' ||
      process.env[variable].includes('your_') ||
      process.env[variable].includes('xxxx')
    ) {
      empty.push(variable);
    }
  });

  if (missing.length > 0) {
    console.error(
      `\n❌ FATAL: Missing required environment variables:\n   ${missing.join('\n   ')}\n`
    );
    process.exit(1);
  }

  if (empty.length > 0 && nodeEnv === 'production') {
    console.error(
      `\n❌ FATAL: The following variables are not properly configured:\n   ${empty.join('\n   ')}\n`
    );
    process.exit(1);
  }

  if (empty.length > 0 && nodeEnv === 'development') {
    console.warn(
      `\n⚠️  WARNING: The following variables need to be configured:\n   ${empty.join('\n   ')}\n`
    );
  }

  // Validate specific formats
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    console.error(
      '\n❌ FATAL: JWT_SECRET must be at least 32 characters long (current: ' +
        process.env.JWT_SECRET.length +
        ')\n'
    );
    process.exit(1);
  }

  if (process.env.MONGODB_URL && !process.env.MONGODB_URL.includes('mongodb')) {
    console.error(
      '\n❌ FATAL: MONGODB_URL does not appear to be a valid MongoDB connection string\n'
    );
    process.exit(1);
  }

  console.log('✅ Environment variables validated successfully');
  return true;
}

module.exports = validateEnv;
