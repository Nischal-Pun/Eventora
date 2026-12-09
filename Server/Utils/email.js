
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Send booking confirmation email
exports.sendBookingEmail = async (userEmail, userName, eventTitle) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: `Booking Confirmation: ${eventTitle}`,
            html: `
                <h2>Hello ${userName},</h2>
                <p>Thank you for booking the event: 
                <strong>${eventTitle}</strong>.</p>
                <p>We look forward to seeing you at the event!</p>
                <p>Best regards,</p>
                <p>The Eventora Team</p>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log('Email sent successfully to', userEmail);

    } catch (error) {
        console.error('Error sending booking email:', error);
        throw error;
    }
};

// Send OTP email
exports.sendOtpEmail = async (email, otp, type) => {
    try {
        const title = type === 'account_verification'
            ? 'Verify Your Eventora Account'
            : 'Confirm Your Event Booking';

        const msg = type === 'account_verification'
            ? 'Please use the following OTP to verify your new Eventora account.'
            : 'Please use the following OTP to verify and confirm your event booking.';

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: title,
            html: `
                <h2>${title}</h2>
                <p>${msg}</p>
                <h1>${otp}</h1>
                <p>Please do not share this OTP with anyone.</p>
                <p>Best regards,</p>
                <p>The Eventora Team</p>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log(`OTP email sent to ${email} for ${type}`);

    } catch (error) {
        console.error(`Error sending OTP email to ${email}:`, error);
        throw new Error('Failed to send OTP email');
    }
};
