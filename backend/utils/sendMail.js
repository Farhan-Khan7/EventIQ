import nodemailer from "nodemailer"
import env from "../config/validateEnv.js"

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS
    }
})


const verifyEmailTemplate = ({ title, message, otp }) => `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f4f4f6;font-family:Arial,Helvetica,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;">
      <tr>
        <td align="center">
          <table width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#C50337;padding:20px;text-align:center;color:#ffffff;font-size:22px;font-weight:bold;">
                EventIQ
              </td>
            </tr>
            <tr>
              <td style="padding:32px 28px;text-align:center;color:#222222;">
                <h2 style="margin:0 0 12px;font-size:20px;">${title}</h2>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.5;color:#555555;">
                  ${message}
                </p>
                <div style="display:inline-block;padding:14px 28px;background:#f4f4f6;border-radius:8px;font-size:32px;letter-spacing:8px;font-weight:bold;color:#C50337;">
                  ${otp}
                </div>
                <p style="margin:24px 0 0;font-size:13px;color:#777777;">
                  This OTP is valid for 5 minutes. Do not share it with anyone.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px;text-align:center;font-size:12px;color:#999999;background:#fafafa;">
                If you did not request this, you can safely ignore this email.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;



const bookingEmailTemplate = ({ userName, eventTitle }) => `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f4f4f6;font-family:Arial,Helvetica,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;">
      <tr>
        <td align="center">
          <table width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;overflow:hidden;">

            <!-- Header -->
            <tr>
              <td style="background:#C50337;padding:20px;text-align:center;color:#ffffff;font-size:22px;font-weight:bold;">
                EventIQ
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:32px 28px;color:#222222;">
                <h2 style="margin:0 0 16px;font-size:20px;text-align:center;">Booking Confirmed</h2>
                <p style="margin:0 0 8px;font-size:15px;color:#555555;">Hi ${userName},</p>
                <p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#555555;">
                  Great news! Your booking has been confirmed by the admin. We look forward to seeing you at the event.
                </p>

                <div style="padding:16px;background:#f4f4f6;border-radius:8px;text-align:center;">
                  <p style="margin:0 0 4px;font-size:13px;color:#777777;">Event</p>
                  <p style="margin:0;font-size:18px;font-weight:bold;color:#C50337;">${eventTitle}</p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:16px;text-align:center;font-size:12px;color:#999999;background:#fafafa;">
                This is an automated email from EventIQ. Please do not reply.
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;







export const sendOtpEmail = async (email, otp, type) => {
    try {

        const title = type === 'account_verification' ? "Verify your EventIQ Account" : "EventIQ Booking Verification"
        const message = type === "account_verification"
            ? 'Please use the following OTP to verify your new EventIQ account!'
            : 'Please use the verify  and confirm your event booking!'


        const mailOptions = {
            from: env.EMAIL_USER,
            to: email,
            subject: title,
            html: verifyEmailTemplate({ title, message, otp })
        }

        await transporter.sendMail(mailOptions)
        console.log(`OTP sent Successfully!`);
    } catch (error) {

        console.log(`email sent failed ! ${error}`)

    }
}

export const sendBookingEmail = async (userEmail, userName, eventTitle) => {
    try {

        const mailOptions = {
            from: env.EMAIL_USER,
            to: userEmail,
            subject: `Booking Confirmed ${eventTitle}`,
            html: bookingEmailTemplate({ userName, eventTitle })
        }

        await transporter.sendMail(mailOptions);
        console.log(`Email sent successfully to ${userName}`)

    } catch (error) {
        console.log(`Confirmed Email sent failed ${error}`)
    }
}