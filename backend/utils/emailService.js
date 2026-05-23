const nodemailer = require('nodemailer');

// Create transporter using environment variables
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// @desc    Send deadline reminder email to a student
const sendDeadlineReminder = async (studentEmail, studentName, projectTitle, deadline) => {
  try {
    const transporter = createTransporter();
    const deadlineDate = new Date(deadline).toLocaleString('en-IN', {
      dateStyle: 'full',
      timeStyle: 'short',
    });

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Student Portal" <noreply@studentportal.com>',
      to: studentEmail,
      subject: `⏰ Deadline Reminder: ${projectTitle}`,
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #f7fafc; padding: 32px; border-radius: 12px;">
          <div style="background: #1e3a5f; color: white; padding: 24px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">🎓 Student Portal</h1>
            <p style="margin: 4px 0 0; opacity: 0.9;">Deadline Reminder</p>
          </div>
          <div style="background: white; padding: 28px; border-radius: 0 0 10px 10px; border: 1px solid #e2e8f0;">
            <p style="font-size: 16px; color: #2d3748;">Hi <strong>${studentName}</strong>,</p>
            <p style="font-size: 15px; color: #4a5568; line-height: 1.6;">
              This is a friendly reminder that the deadline for the following project is approaching:
            </p>
            <div style="background: #ebf8ff; border-left: 4px solid #3182ce; padding: 16px; border-radius: 0 8px 8px 0; margin: 20px 0;">
              <p style="margin: 0; font-weight: 700; color: #1e3a5f; font-size: 18px;">${projectTitle}</p>
              <p style="margin: 8px 0 0; color: #2b6cb0; font-size: 14px;">📅 Deadline: <strong>${deadlineDate}</strong></p>
            </div>
            <p style="font-size: 15px; color: #4a5568; line-height: 1.6;">
              Please make sure to submit your work before the deadline. Late submissions will be marked accordingly.
            </p>
            <p style="font-size: 14px; color: #718096; margin-top: 24px;">
              — Student Portal Team
            </p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Reminder sent to ${studentEmail} for "${projectTitle}" — Message ID: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`❌ Failed to send email to ${studentEmail}:`, error.message);
  }
};

// @desc    Send evaluation notification email to a student
const sendEvaluationNotification = async (studentEmail, studentName, projectTitle, grade, feedback) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Student Portal" <noreply@studentportal.com>',
      to: studentEmail,
      subject: `📝 Your submission for "${projectTitle}" has been graded`,
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #f7fafc; padding: 32px; border-radius: 12px;">
          <div style="background: #1e3a5f; color: white; padding: 24px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">🎓 Student Portal</h1>
            <p style="margin: 4px 0 0; opacity: 0.9;">Evaluation Result</p>
          </div>
          <div style="background: white; padding: 28px; border-radius: 0 0 10px 10px; border: 1px solid #e2e8f0;">
            <p style="font-size: 16px; color: #2d3748;">Hi <strong>${studentName}</strong>,</p>
            <p style="font-size: 15px; color: #4a5568; line-height: 1.6;">
              Your submission for <strong>${projectTitle}</strong> has been evaluated:
            </p>
            <div style="text-align: center; margin: 24px 0;">
              <div style="display: inline-block; width: 90px; height: 90px; border-radius: 50%; border: 4px solid ${grade >= 80 ? '#38a169' : grade >= 60 ? '#d69e2e' : '#e53e3e'}; line-height: 90px; font-size: 28px; font-weight: 800; color: ${grade >= 80 ? '#38a169' : grade >= 60 ? '#d69e2e' : '#e53e3e'};">
                ${grade}
              </div>
              <p style="color: #718096; font-size: 14px; margin-top: 8px;">out of 100</p>
            </div>
            <div style="background: #f7fafc; border-left: 4px solid #3182ce; padding: 16px; border-radius: 0 8px 8px 0;">
              <p style="margin: 0 0 8px; font-weight: 700; color: #2d3748;">Faculty Feedback:</p>
              <p style="margin: 0; color: #4a5568; font-style: italic; line-height: 1.6;">${feedback}</p>
            </div>
            <p style="font-size: 14px; color: #718096; margin-top: 24px;">
              — Student Portal Team
            </p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Evaluation notification sent to ${studentEmail} — Message ID: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`❌ Failed to send evaluation email to ${studentEmail}:`, error.message);
  }
};

module.exports = { sendDeadlineReminder, sendEvaluationNotification };
