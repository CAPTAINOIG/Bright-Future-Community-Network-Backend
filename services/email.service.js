const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = !!(config.email.user && config.email.password);
    
    if (this.isConfigured) {
      try {
        this.transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          auth: {
            user: config.email.user,
            pass: config.email.password,
          },
          tls: {
            rejectUnauthorized: false,
          },
        });
        logger.info('Email service initialized successfully');
      } catch (error) {
        logger.warn('Email service failed to initialize:', error.message);
        this.isConfigured = false;
      }
    } else {
      logger.warn('Email service not configured (missing EMAIL_USER or EMAIL_PASSWORD)');
    }
  }

  async sendWelcomeEmail(email, username) {
    if (!this.isConfigured || !this.transporter) {
      logger.info(`Skipping welcome email to ${email} - email service not configured`);
      return;
    }
    
    const Captain = "https://res.cloudinary.com/dbp6ovv7b/image/upload/v1796894346/jpzh4s4j3tzcj3rbreaa.png";
    
    const mailOptions = {
      from: config.email.user,
      to: email,
      subject: "Welcome to Captain Track",
      html: `
        <div style="background-color: rgb(4,48,64); padding: 20px; color: rgb(179,148,113); border-radius: 5px">
          <img src="${Captain}" alt="Captain Track Logo" style="max-width: 150px; height: 130px; margin-bottom: 20px; margin-left: 300px;">
          <div style="text-align: center;">
            <p style="font-size: 18px;">Hello, ${username}!</p>
            <p style="font-size: 16px;">Welcome to Captain Track! We're thrilled that you've chosen to register with us.</p>
            <p style="font-size: 16px;">If you have any questions or need assistance, feel free to reach out.</p>
            <p style="font-size: 16px;">Thank you for joining us.</p>
            <p style="font-size: 16px;">Best regards,</p>
            <p style="font-size: 16px;">The Captain Track Team</p>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      logger.info(`Welcome email sent to ${email}`);
    } catch (error) {
      logger.error(`Failed to send welcome email to ${email}:`, error);
    }
  }

  async sendContactEmail(email, fullname) {
    if (!this.isConfigured || !this.transporter) {
      logger.info(`Skipping contact acknowledgement email to ${email} - email service not configured`);
      return;
    }

    const BFCNLogo = "https://res.cloudinary.com/dbp6ovv7b/image/upload/v1796894346/jpzh4s4j3tzcj3rbreaa.png";

    const mailOptions = {
      from: config.email.user,
      to: email,
      subject: 'We have received your message - BFCN',
      html: `
        <div style="background-color: #f4f6f5; padding: 24px; font-family: Arial, Helvetica, sans-serif;">
          <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
            <div style="background-color: #17603f; padding: 24px 32px; text-align: center;">
              <img src="${BFCNLogo}" alt="BFCN" style="max-height: 48px; height: auto; display: inline-block;" />
            </div>
            <div style="padding: 32px;">
              <p style="margin: 0 0 16px; font-size: 16px; color: #111827;">Hello ${fullname},</p>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                Thank you for reaching out to BFCN. We have received your message and a member
                of our team will get back to you as soon as possible.
              </p>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                Whether you are interested in donating, partnering with us, volunteering or
                sharing feedback, we truly appreciate your interest in supporting our community.
              </p>
              <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #374151;">
                If your enquiry is urgent, simply reply to this email and we will prioritise it.
              </p>
              <p style="margin: 0; font-size: 15px; color: #374151;">
                Warm regards,<br />
                <strong>The BFCN Team</strong>
              </p>
            </div>
            <div style="padding: 20px 32px; background-color: #eff7f2; border-top: 1px solid #dcefe4;">
              <p style="margin: 0; font-size: 12px; color: #6b7280;">
                This is an automated acknowledgement of your recent message to BFCN.
              </p>
            </div>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      logger.info(`Contact acknowledgement email sent to ${email}`);
    } catch (error) {
      logger.error(`Failed to send contact acknowledgement email to ${email}:`, error);
    }
  }

  async sendContactReplyEmail(email, fullname, subject, replyBody) {
    if (!this.isConfigured || !this.transporter) {
      logger.info(`Skipping contact reply email to ${email} - email service not configured`);
      return;
    }

    const BFCNLogo = "https://res.cloudinary.com/dbp6ovv7b/image/upload/v1796894346/jpzh4s4j3tzcj3rbreaa.png";

    const safeBody = String(replyBody || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br />');

    const mailOptions = {
      from: config.email.user,
      to: email,
      subject: subject || 'Reply from BFCN',
      html: `
        <div style="background-color: #f4f6f5; padding: 24px; font-family: Arial, Helvetica, sans-serif;">
          <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
            <div style="background-color: #17603f; padding: 24px 32px; text-align: center;">
              <img src="${BFCNLogo}" alt="BFCN" style="max-height: 48px; height: auto; display: inline-block;" />
            </div>
            <div style="padding: 32px;">
              <p style="margin: 0 0 16px; font-size: 16px; color: #111827;">Hello ${fullname},</p>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #374151;">
                Thank you for reaching out to BFCN. Here is our response to your message:
              </p>
              <div style="margin: 0 0 24px; padding: 16px 20px; background-color: #f6faf8; border: 1px solid #dcefe4; border-radius: 10px; font-size: 15px; line-height: 1.6; color: #374151;">
                ${safeBody}
              </div>
              <p style="margin: 0; font-size: 15px; color: #374151;">
                Warm regards,<br />
                <strong>The BFCN Team</strong>
              </p>
            </div>
            <div style="padding: 20px 32px; background-color: #eff7f2; border-top: 1px solid #dcefe4;">
              <p style="margin: 0; font-size: 12px; color: #6b7280;">
                You are receiving this email because you contacted BFCN. Simply reply to reach us again.
              </p>
            </div>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      logger.info(`Contact reply email sent to ${email}`);
    } catch (error) {
      logger.error(`Failed to send contact reply email to ${email}:`, error);
    }
  }

}

module.exports = new EmailService();
