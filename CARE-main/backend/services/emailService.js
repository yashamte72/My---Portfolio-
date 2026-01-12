const nodemailer = require('nodemailer');
// import { createTransport } from "nodemailer";

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  async sendWarningEmail(doctor, patient, warning) {
    try {
      const subject = `${warning.type.toUpperCase()} Heart Rate Alert - ${patient.name}`;
      
      const html = `
        <h2>Heart Rate Alert</h2>
        <p><strong>Patient:</strong> ${patient.name} (${patient.email})</p>
        <p><strong>Alert Type:</strong> ${warning.type.toUpperCase()}</p>
        <p><strong>Heart Rate:</strong> ${warning.heartRate} bpm</p>
        <p><strong>Time:</strong> ${new Date(warning.timestamp).toLocaleString()}</p>
        <p><strong>Message:</strong> ${warning.message}</p>
        
        <p>Please check the patient dashboard for more details.</p>
      `;

      await this.transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: doctor.email,
        subject,
        html
      });

      console.log(`Warning email sent to ${doctor.email}`);
    } catch (error) {
      console.error('Error sending warning email:', error);
    }
  }
}

module.exports = new EmailService();