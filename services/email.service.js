const nodemailer = require('nodemailer');
const emailConfig = require('../config/email.config');
const { logger } = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: emailConfig.service,
      auth: emailConfig.auth
    });
  }

  async sendEmail(to, subject, html) {
    try {
      // Email sozlamalari to'ldirilganligini tekshirish
      if (!emailConfig.auth.user || !emailConfig.auth.pass) {
        logger.warn('Email credentials not configured. Skipping email send.');
        return { success: false, message: 'Email not configured' };
      }

      const mailOptions = {
        from: emailConfig.from,
        to,
        subject,
        html
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent successfully to ${to}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      logger.error(`Failed to send email to ${to}:`, error);
      return { success: false, error: error.message };
    }
  }

  async sendWelcomeEmail(user, loginUrl) {
    const template = emailConfig.templates.welcome;
    const html = template.getHtml({
      fullname: user.fullname,
      username: user.username,
      role: user.role,
      loginUrl
    });
    return await this.sendEmail(user.email, template.subject, html);
  }

  async sendNewUserEmail(user, password, loginUrl) {
    const template = emailConfig.templates.newUser;
    const html = template.getHtml({
      fullname: user.fullname,
      username: user.username,
      password,
      role: user.role,
      loginUrl
    });
    return await this.sendEmail(user.email, template.subject, html);
  }

  async sendXomAshyoNotification(userEmail, xomAshyo) {
    const template = emailConfig.templates.xomAshyo;
    const html = template.getHtml({
      fermer: xomAshyo.fermer,
      miqdor: xomAshyo.miqdor,
      yoglilik: xomAshyo.yoglilik,
      sifat: xomAshyo.sifat,
      narx: xomAshyo.narx,
      jami: xomAshyo.miqdor * xomAshyo.narx,
      sana: xomAshyo.sana
    });
    return await this.sendEmail(userEmail, template.subject, html);
  }
}

module.exports = new EmailService();
