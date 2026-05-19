const SibApiV3Sdk = require("sib-api-v3-sdk");

// Initialize the Brevo Client
const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications["api-key"];
// Use an environment variable for security!
apiKey.apiKey = process.env.BREVO_API_KEY || "YOUR_API_V3_KEY";
const senderEmail = process.env.SENDER_EMAIL || "example@maisonstudio.com";

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

export const sendEmail = async (
	to: string,
	subject: string,
	htmlContent: string,
): Promise<void> => {
	const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();

	sendSmtpEmail.subject = subject;
	sendSmtpEmail.htmlContent = htmlContent;
	sendSmtpEmail.sender = {
		name: "Maison Studio",
		email: senderEmail,
	};
	sendSmtpEmail.to = [{ email: to }];

	try {
		const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
		console.log("API Response from Brevo:", data);
		console.log("📧 Email sent successfully. Message ID:", data.messageId);
	} catch (error) {
		console.error("❌ Error sending email via Brevo:", error);
		throw new Error("Failed to send email");
	}
};

export const getAccountVerifiedEmailTemplate = (userEmail: string): string => {
	return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Verified - Maison Studio</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                background-color: #f9f9f9;
                margin: 0;
                padding: 20px;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                padding: 40px;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            }
            .header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 3px solid #000;
                padding-bottom: 20px;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                color: #000;
            }
            .content {
                margin-bottom: 30px;
            }
            .content p {
                margin: 10px 0;
                font-size: 16px;
                line-height: 1.8;
            }
            .status-badge {
                display: block;
                width: fit-content;
                margin: 20px auto;
                padding: 10px 20px;
                background-color: #e6f4ea;
                color: #1e7e34;
                border-radius: 20px;
                font-weight: bold;
                font-size: 14px;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #eee;
                font-size: 12px;
                color: #999;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Maison Studio</h1>
                <p>Creative Community Access</p>
            </div>

            <div class="content">
                <div class="status-badge">✓ Account Verified</div>

                <p>Hello,</p>
                
                <p>We are pleased to inform you that your <strong>Maison Studio</strong> account has been successfully verified.</p>
                
                <p>All platform features are now unlocked for your account. You can now engage with the community, manage your professional profile, and collaborate on active projects.</p>

                <p>No further action is required on your part. Simply visit our website to get started.</p>

                <p>Best regards,<br><strong>The Maison Studio Team</strong></p>
            </div>

            <div class="footer">
                <p>&copy; 2026 Maison Studio. All rights reserved.</p>
                <p>This is an automated notification regarding your account status.</p>
                <p><strong>Verified Email:</strong> ${userEmail}</p>
            </div>
        </div>
    </body>
    </html>
  `;
};

export const getAccountRejectedEmailTemplate = (userEmail: string): string => {
	return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Application Status - Maison Studio</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                background-color: #f9f9f9;
                margin: 0;
                padding: 20px;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                padding: 40px;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            }
            .header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 3px solid #d32f2f;
                padding-bottom: 20px;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                color: #d32f2f;
            }
            .content {
                margin-bottom: 30px;
            }
            .content p {
                margin: 10px 0;
                font-size: 16px;
                line-height: 1.8;
            }
            .status-badge {
                display: block;
                width: fit-content;
                margin: 20px auto;
                padding: 10px 20px;
                background-color: #ffebee;
                color: #c62828;
                border-radius: 20px;
                font-weight: bold;
                font-size: 14px;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            .info-box {
                background-color: #fafafa;
                border-left: 4px solid #d32f2f;
                padding: 15px;
                margin: 20px 0;
                border-radius: 4px;
                font-size: 14px;
                line-height: 1.7;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #eee;
                font-size: 12px;
                color: #999;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Application Status Update</h1>
                <p>Maison Studio</p>
            </div>

            <div class="content">
                <div class="status-badge">✗ Application Not Approved</div>

                <p>Hello,</p>
                
                <p>Thank you for your interest in joining <strong>Maison Studio</strong>. After careful review, we regret to inform you that your application has not been approved at this time.</p>

                <div class="info-box">
                    <strong>What happens next:</strong><br>
                    Your account has been removed from our system. If you would like to reapply in the future, you may register again with an updated profile.
                </div>

                <p>We appreciate your understanding and encourage you to reapply when you feel your profile better aligns with our community standards and requirements.</p>

                <p>If you have any questions about this decision, please don't hesitate to contact our support team.</p>

                <p>Best regards,<br><strong>The Maison Studio Team</strong></p>
            </div>

            <div class="footer">
                <p>&copy; 2026 Maison Studio. All rights reserved.</p>
                <p>This is an automated notification regarding your application status.</p>
                <p><strong>Associated Email:</strong> ${userEmail}</p>
            </div>
        </div>
    </body>
    </html>
  `;
};
export const getPaymentVerifiedEmailTemplate = (
	userEmail: string,
	amount: string,
): string => {
	return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Payment Confirmed - Maison Studio</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f9f9f9; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #2e7d32; padding-bottom: 20px; }
            .header h1 { margin: 0; font-size: 28px; color: #2e7d32; }
            .content { margin-bottom: 30px; }
            .status-badge { display: block; width: fit-content; margin: 20px auto; padding: 10px 20px; background-color: #e8f5e9; color: #2e7d32; border-radius: 20px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; }
            .receipt-box { background-color: #f8f9fa; border: 1px dashed #ccc; padding: 20px; margin: 20px 0; border-radius: 4px; text-align: center; }
            .amount { font-size: 32px; font-weight: bold; color: #000; margin: 10px 0; }
            .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #999; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Payment Received</h1>
                <p>Maison Studio</p>
            </div>
            <div class="content">
                <div class="status-badge">✓ Payment Verified</div>
                <p>Hello,</p>
                <p>Great news! We have successfully processed and verified your payment. Your transaction is now complete.</p>
                
                <div class="receipt-box">
                    <span style="font-size: 14px; color: #666;">Amount Confirmed</span>
                    <div class="amount">$${amount}</div>
                    <span style="font-size: 12px; color: #888;">Transaction ID: ${Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
                </div>

                <p>Your access to the premium services or products associated with this payment has been activated. You can view your full transaction history in your account dashboard.</p>
                <p>Thank you for your continued support of Maison Studio.</p>
                <p>Best regards,<br><strong>The Maison Studio Team</strong></p>
            </div>
            <div class="footer">
                <p>&copy; 2026 Maison Studio. All rights reserved.</p>
                <p><strong>Account:</strong> ${userEmail}</p>
            </div>
        </div>
    </body>
    </html>
  `;
};

export const getPaymentRejectedEmailTemplate = (
	userEmail: string,
	amount: string,
): string => {
	return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Payment Failed - Maison Studio</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f9f9f9; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #f57c00; padding-bottom: 20px; }
            .header h1 { margin: 0; font-size: 28px; color: #f57c00; }
            .status-badge { display: block; width: fit-content; margin: 20px auto; padding: 10px 20px; background-color: #fff3e0; color: #e65100; border-radius: 20px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; }
            .alert-box { background-color: #fff5f5; border-left: 4px solid #f57c00; padding: 15px; margin: 20px 0; font-size: 14px; }
            .cta-button { display: block; width: 200px; margin: 30px auto; padding: 15px; background-color: #000; color: #fff; text-align: center; text-decoration: none; border-radius: 5px; font-weight: bold; }
            .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #999; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Payment Unsuccessful</h1>
                <p>Maison Studio</p>
            </div>
            <div class="content">
                <div class="status-badge">! Action Required</div>
                <p>Hello,</p>
                <p>We're writing to let you know that your recent payment attempt of <strong>$${amount}</strong> could not be processed.</p>
                
                <div class="alert-box">
                    <strong>Possible reasons:</strong><br>
                    • Incorrect billing information<br>
                    • Insufficient funds<br>
                    • Transaction declined by your bank
                </div>

                <p>To avoid any interruption to your service, please review your payment details and try again. No funds were captured from your account for this failed attempt.</p>
                
                <a href="https://maisonstudio.com/billing" class="cta-button">Update Payment Info</a>

                <p>If you believe this is an error, please contact your bank or reach out to our support team.</p>
                <p>Best regards,<br><strong>The Maison Studio Team</strong></p>
            </div>
            <div class="footer">
                <p>&copy; 2026 Maison Studio. All rights reserved.</p>
                <p><strong>Account:</strong> ${userEmail}</p>
            </div>
        </div>
    </body>
    </html>
  `;
};
