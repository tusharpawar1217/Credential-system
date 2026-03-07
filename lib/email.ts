import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendCertificateEmail(
  recipientEmail: string,
  recipientName: string,
  eventName: string,
  certificateUrl: string,
  credentialId: string
) {
  // Skip email if Resend API key not configured
  if (!resend || !process.env.RESEND_API_KEY) {
    console.log('⚠️  Email skipped - Configure RESEND_API_KEY in environment variables');
    console.log(`📧 Would send to: ${recipientEmail}`);
    console.log(`🔗 Certificate URL: ${certificateUrl}`);
    console.log(`🔑 Credential ID: ${credentialId}`);
    return;
  }

  try {
    console.log('📤 Sending email via Resend...');
    console.log(`📧 Recipient: ${recipientEmail}`);
    
    const { data, error } = await resend.emails.send({
      from: 'DOT SPPU Credentials <onboarding@resend.dev>',
      replyTo: 'dot.sppu.credential@gmail.com',
      to: recipientEmail,
      subject: `Your Certificate - ${eventName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #17493E 0%, #4FB09E 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Congratulations!</h1>
          </div>
          
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
            <h2 style="color: #17493E; margin-top: 0;">Dear ${recipientName},</h2>
            
            <p style="font-size: 16px; color: #555;">
              Your certificate for <strong style="color: #4FB09E;">${eventName}</strong> is ready!
            </p>
            
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 25px 0;">
              <p style="margin: 0; color: #666; font-size: 14px;">Credential ID</p>
              <p style="margin: 5px 0 0 0; font-size: 20px; font-weight: bold; color: #17493E; font-family: monospace;">${credentialId}</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${certificateUrl}" 
                 style="background: #4FB09E; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold; font-size: 16px;">
                📄 Download Certificate
              </a>
            </div>
            
            <div style="background: #e8f5f1; padding: 15px; border-radius: 8px; margin: 25px 0;">
              <p style="margin: 0; font-size: 14px; color: #555;">
                <strong>🔍 Verify Your Certificate:</strong><br>
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/verify/${credentialId}" 
                   style="color: #4FB09E; text-decoration: none;">
                  ${process.env.NEXT_PUBLIC_APP_URL}/verify/${credentialId}
                </a>
              </p>
            </div>
            
            <p style="font-size: 14px; color: #666; margin-top: 30px;">
              This certificate is digitally signed and can be verified by anyone using the credential ID or QR code.
            </p>
          </div>
          
          <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
            <p style="margin: 5px 0;">
              <strong>Department of Technology</strong><br>
              Savitribai Phule Pune University
            </p>
            <p style="margin: 15px 0 5px 0;">
              This is an automated email. Please do not reply.
            </p>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('❌ Resend API error:', error);
      
      // Check if it's a domain verification error
      if (error.message && error.message.includes('verify a domain')) {
        console.log('\n⚠️  RESEND LIMITATION:');
        console.log('Free tier can only send to: tanujpawar179@gmail.com');
        console.log('\n📝 Solutions:');
        console.log('1. Test with tanujpawar179@gmail.com');
        console.log('2. Verify a domain at: https://resend.com/domains');
        console.log('3. Upgrade to Resend Pro ($20/month)');
        console.log('\n✅ Certificate was still generated and saved!');
        console.log(`🔗 Download: ${certificateUrl}`);
        console.log(`🔑 Credential: ${credentialId}\n`);
      }
      return;
    }
    
    console.log('✅ Email sent successfully via Resend!');
    console.log(`📧 Recipient: ${recipientEmail}`);
    console.log(`📬 Email ID: ${data?.id}`);
  } catch (error: any) {
    console.error('❌ Email sending failed:', error.message);
    console.log('✅ Certificate was still generated and saved!');
    // Don't throw error - certificate is still generated
  }
}
