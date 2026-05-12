const dotenv = require('dotenv');
const path = require('path');
const Joi = require('joi');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const envVarsSchema = Joi.object()
  .keys({
    NODE_ENV: Joi.string().valid('production', 'development', 'test').required(),
    PORT: Joi.number().default(3001),
    MONGODB_URL: Joi.string().required().description('Mongo DB url'),
    JWT_SECRET: Joi.string().required().description('JWT secret key'),
    JWT_ACCESS_EXPIRATION_MINUTES: Joi.number().default(30).description('minutes after which access tokens expire'),
    JWT_REFRESH_EXPIRATION_DAYS: Joi.number().default(30).description('days after which refresh tokens expire'),
    JWT_RESET_PASSWORD_EXPIRATION_MINUTES: Joi.number()
      .default(10)
      .description('minutes after which reset password token expires'),
    JWT_VERIFY_EMAIL_EXPIRATION_MINUTES: Joi.number()
      .default(10)
      .description('minutes after which verify email token expires'),
    JWT_VERIFY_EMAIL_EXPIRATION_DAYS: Joi.number().default(30).description('days after which verify email token expire'),
    SMTP_HOST: Joi.string().description('server that will send the emails'),
    SMTP_PORT: Joi.number().description('port to connect to the email server'),
    SMTP_USERNAME: Joi.string().description('username for email server'),
    SMTP_PASSWORD: Joi.string().description('password for email server'),
    EMAIL_FROM: Joi.string().description('the from field in the emails sent by the app'),
    WEBSITE_URL: Joi.string().description('website url needs to be passed'),
    UPLOAD_MODULE_PREFIX: Joi.string().description('module upload starting prefix needs to be passed'),
    SCHOOL_VERIFY_URL: Joi.string().description('school verify url needs to be passed'),
    WEBSITE_NAME: Joi.string().description('website name needs to be passed'),
    UPLOAD_SOFTWARE_IN_TABLET_PREFIX: Joi.string().description(
      'tablet upload and download starting prefix needs to be passed'
    ),
    UPLOAD_SOFTWARE_IN_VR_PREFIX: Joi.string().description('vr upload and download starting prefix needs to be passed'),
  })
  .unknown();

const { value: envVars, error } = envVarsSchema.prefs({ errors: { label: 'key' } }).validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

module.exports = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  mongoose: {
    url: envVars.MONGODB_URL + (envVars.NODE_ENV === 'test' ? '-test' : ''),
    options: {
      useCreateIndex: true,
      useNewUrlParser: true,
      useUnifiedTopology: true,
      useFindAndModify: false,
    },
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    accessExpirationMinutes: envVars.JWT_ACCESS_EXPIRATION_MINUTES,
    refreshExpirationDays: envVars.JWT_REFRESH_EXPIRATION_DAYS,
    resetPasswordExpirationMinutes: envVars.JWT_RESET_PASSWORD_EXPIRATION_MINUTES,
    verifyEmailExpirationMinutes: envVars.JWT_VERIFY_EMAIL_EXPIRATION_MINUTES,
    verifySchoolEmailExpiry: envVars.JWT_VERIFY_EMAIL_EXPIRATION_DAYS,
  },
  email: {
    smtp: {
      host: envVars.SMTP_HOST,
      port: envVars.SMTP_PORT,
      auth: {
        user: envVars.SMTP_USERNAME,
        pass: envVars.SMTP_PASSWORD,
      },
    },
    from: envVars.EMAIL_FROM,
  },
  aws: {
    secretAccessKeyId: envVars.AWS_ACCESS_KEY_ID,
    secretKey: envVars.AWS_SECRET_KEY,
    S3: {
      bucketName: envVars.AWS_BUCKET_NAME,
      bucketRegion: envVars.AWS_REGION,
    },
  },
  websiteUrl: envVars.WEBSITE_URL,
  schoolVerifyUrl: envVars.SCHOOL_VERIFY_URL,
  uploadModulePrefix: envVars.UPLOAD_MODULE_PREFIX,
  schoolStatus: {
    pending: 'pending',
    activated: 'activated',
    deactivated: 'deactivated',
  },
  websiteName: envVars.WEBSITE_NAME,
  accountName: envVars.ACCOUNT_NAME,
  accountNumber: envVars.ACCOUNT_NUMBER,
  gst: envVars.GST,
  tabletPrefix: envVars.UPLOAD_SOFTWARE_IN_TABLET_PREFIX,
  vrPrefix: envVars.UPLOAD_SOFTWARE_IN_VR_PREFIX,
};
