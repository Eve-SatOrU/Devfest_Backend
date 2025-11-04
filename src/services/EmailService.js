  const nodemailer = require('nodemailer');
  const logger = require('../utils/logger');

  class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

    async sendEmail(to, subject, html, text) {
      try {
        const info = await this.transporter.sendMail({
          from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
          to,
          subject,
          html,
          text
        });

        logger.info(`Email sent successfully: ${info.messageId}`);
        return info;
        
      } catch (error) {
        logger.error('Email sending failed:', error);
        throw error;
      }
    }

    async sendConfirmationEmail(registration) {
      const subject = 'Event Registration Confirmed - Thank You!';
      
      const interestsList = registration.subjectInterests.join(', ');
      
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #007bff; color: white; padding: 20px; text-align: center; }
              .content { padding: 20px; background: #f9f9f9; }
              .details { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #007bff; }
              .footer { text-align: center; padding: 20px; color: #666; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Registration Confirmed!</h1>
              </div>
              <div class="content">
                <p>Dear ${registration.fullName},</p>
                <p>Thank you for registering for our event. Your registration has been successfully confirmed.</p>
                
                <div class="details">
                  <h3>Registration Details:</h3>
                  <ul>
                    <li><strong>Name:</strong> ${registration.fullName}</li>
                    <li><strong>Email:</strong> ${registration.email}</li>
                    <li><strong>Academic Year:</strong> ${registration.academicYear}</li>
                    <li><strong>Major Study:</strong> ${registration.majorStudy}</li>
                    <li><strong>Subject Interests:</strong> ${interestsList}</li>
                  </ul>
                </div>
                
                <p>We're excited to have you join us! More details about the event will be sent to you closer to the date.</p>
                <p>If you have any questions, please don't hesitate to contact us.</p>
              </div>
              <div class="footer">
                <p>Best regards,<br>Event Organization Team</p>
                <p><small>This is an automated message. Please do not reply to this email.</small></p>
              </div>
            </div>
          </body>
        </html>
      `;

      const text = `
        Registration Confirmed!
        
        Dear ${registration.fullName},
        
        Thank you for registering for our academic event. Your registration has been successfully confirmed.
        
        Registration Details:
        - Name: ${registration.fullName}
        - Email: ${registration.email}
        - Academic Year: ${registration.academicYear}
        - Major Study: ${registration.majorStudy}
        - Subject Interests: ${interestsList}
        - Registration ID: ${registration.id}
        
        We're excited to have you join us! More details about the event will be sent to you closer to the date.
        
        If you have any questions, please don't hesitate to contact us.
        
        Best regards,
        Event Organization Team
      `;

      return this.sendEmail(registration.email, subject, html, text);
    }
  }

  module.exports = new EmailService();