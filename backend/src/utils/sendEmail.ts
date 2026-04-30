import nodemailer from 'nodemailer';

/**
 * Reusable utility to send emails using Nodemailer
 * @param to Recipient email address
 * @param subject Email subject line
 * @param text Plain text content of the email
 * @param html Optional HTML content of the email
 */
export const sendEmail = async (
    to: string,
    subject: string,
    text: string,
    html?: string
): Promise<void> => {
    try {
        // Create a transporter using Gmail SMTP
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS, // This should be a Gmail App Password
            },
        });

        // Define email options
        const mailOptions = {
            from: `"TunaTracker" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html: html || text,
        };

        // Send the email
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: %s', info.messageId);
    } catch (error) {
        console.error('Error sending email:', error);
        // We don't throw the error here to avoid breaking the main flow, 
        // but it's logged for debugging.
    }
};
