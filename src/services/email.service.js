const nodemailer = require('nodemailer');
const config = require('../config/config');
const logger = require('../config/logger');
const querystring = require('querystring');

const transport = nodemailer.createTransport(config.email.smtp);
/* istanbul ignore next */
if (config.env !== 'test') {
  transport
    .verify()
    .then(() => logger.info('Connected to email server'))
    .catch(() => logger.warn('Unable to connect to email server. Make sure you have configured the SMTP options in .env'));
}

/**
 * Send an email
 * @param {string} to
 * @param {string} subject
 * @param {string} text
 * @returns {Promise}
 */
const sendEmail = async (to, subject, text,from = config.email.from) => {
  const msg = { from: from, to, subject, text };
  await transport.sendMail(msg);
};

/**
 * Send an email
 * @param {string} to
 * @param {string} subject
 * @param {string} html 
 * @returns {Promise}
 */
const sendHTMLEmail = async (to, subject, html,from = config.email.from) => {
  const msg = { from: from, to, subject, html };
  await transport.sendMail(msg);
};

/**
 * Send reset password email
 * @param {string} to
 * @param {string} token
 * @returns {Promise}
 */
const sendResetPasswordEmail = async (to, token) => {
  const subject = 'Reset password';
  const encodedTokenCode = querystring.escape(token);
  let from = `${config.websiteName} <${config.email.from}>`
  // replace this url with the link to the reset password page of your front-end app
  const resetPasswordUrl = `${config.websiteUrl}/reset-password?token=${encodedTokenCode}`;
  const resetURlBtn = `<a style="display:block; padding:8px 16px;background: dodgerblue;color: white;border-radius: 4px;width: fit-content;text-decoration: none;font-weight: bold;margin: 12px;" href="${resetPasswordUrl}" target="_blank">Reset Password</a>`
  const html = `Dear user,<br/>
To reset your password, click on this link: ${resetURlBtn}
If you did not request any password resets, then ignore this email.`;
  await sendHTMLEmail(to, subject, html,from);
};

/**
 * Send verification email
 * @param {string} to
 * @param {string} token
 * @returns {Promise}
 */
const sendVerificationEmail = async (to, token, verifyUrl = config.websiteUrl, fromSchool = false) => {
  const subject = 'Email Verification';
  const encodedTokenCode = querystring.escape(token);
let from = `${config.websiteName} <${config.email.from}>`
if(fromSchool){
  const html = `Dear user,<br/>To verify your email, click on this link:<a style="display:block; padding:8px 16px;background: dodgerblue;color: white;border-radius: 4px;width: fit-content;text-decoration: none;font-weight: bold;margin: 12px;" href="${verifyUrl}/verify?verify-me=${encodedTokenCode}" target="_blank">Verify Your Account</a>If you did not create an account, then ignore this email.`
  await sendHTMLEmail(to, subject, html,from);
}else {
 // replace this url with the link to the email verification page of your front-end app
 const verificationEmailUrl = `${verifyUrl}/verify-email?token=${encodedTokenCode}`;
 const text = `Dear user,
To verify your email, click on this link: ${verificationEmailUrl}
If you did not create an account, then ignore this email.`;
await sendEmail(to, subject, text,from);
}
};

module.exports = {
  transport,
  sendEmail,
  sendResetPasswordEmail,
  sendVerificationEmail,
  sendHTMLEmail
};
