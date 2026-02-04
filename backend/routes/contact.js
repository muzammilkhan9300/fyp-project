// backend/routes/contact.js
const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

// Contact form submission
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, service, subject, message } = req.body;

    console.log('📧 Contact form submission received:', { name, email, service });

    // Input validation
    if (!name || !email || !message) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email, and message are required' 
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide a valid email address' 
      });
    }

    // Check if email credentials are set
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('❌ Email credentials not configured');
      // Still return success but log the data
      console.log('📝 Contact form data (no email sent):', {
        name, email, phone, service, subject, message
      });
      
      return res.status(200).json({ 
        success: true, 
        message: 'Message received! We will contact you soon. (Email service not configured)' 
      });
    }

    // Create email transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Verify transporter configuration
    await transporter.verify();
    console.log('✅ Email transporter verified');

    // Email to company
    const companyMailOptions = {
      from: `"SolarTechPro Website" <${process.env.EMAIL_USER}>`,
      to: process.env.CONTACT_EMAIL || process.env.EMAIL_USER,
      replyTo: email,
      subject: `📧 New Contact: ${subject || 'Message from ' + name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px;">
          <div style="background: linear-gradient(135deg, #0ea5e9, #38bdf8); padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0;">SolarTechPro</h1>
            <p style="color: rgba(255,255,255,0.8); margin: 5px 0 0 0;">New Contact Form Submission</p>
          </div>
          
          <div style="padding: 20px;">
            <h2 style="color: #1e293b; margin-top: 0;">Contact Details</h2>
            
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #64748b; width: 120px;"><strong>Name:</strong></td>
                <td style="padding: 8px 0; color: #1e293b;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;"><strong>Email:</strong></td>
                <td style="padding: 8px 0; color: #1e293b;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;"><strong>Phone:</strong></td>
                <td style="padding: 8px 0; color: #1e293b;">${phone || 'Not provided'}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;"><strong>Service:</strong></td>
                <td style="padding: 8px 0; color: #1e293b;">${service || 'Not specified'}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;"><strong>Subject:</strong></td>
                <td style="padding: 8px 0; color: #1e293b;">${subject || 'No subject'}</td>
              </tr>
            </table>

            <div style="margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 6px;">
              <h3 style="color: #1e293b; margin-top: 0;">Message:</h3>
              <p style="color: #475569; line-height: 1.6; white-space: pre-wrap; margin: 0;">${message}</p>
            </div>

            <div style="margin-top: 25px; padding-top: 15px; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; font-size: 12px;">
                This message was sent from the SolarTechPro website contact form.<br>
                Received: ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}
              </p>
            </div>
          </div>
        </div>
      `,
    };

    // Send email to company
    await transporter.sendMail(companyMailOptions);
    console.log('✅ Email sent to company');

    // Optional: Send confirmation email to customer
    const customerMailOptions = {
      from: `"SolarTechPro" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Thank you for contacting SolarTechPro!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #0ea5e9, #38bdf8); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0;">Thank You!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">We have received your message</p>
          </div>
          
          <div style="padding: 20px;">
            <p>Dear <strong>${name}</strong>,</p>
            
            <p>Thank you for contacting <strong>SolarTechPro</strong>. We have received your inquiry and our team will get back to you within 2 hours.</p>
            
            <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0;"><strong>Your Inquiry Summary:</strong></p>
              <p style="margin: 5px 0;">Service: ${service || 'Not specified'}</p>
              <p style="margin: 5px 0;">Message: ${message.substring(0, 100)}${message.length > 100 ? '...' : ''}</p>
            </div>

            <p><strong>What happens next?</strong></p>
            <ul>
              <li>Our solar expert will review your requirements</li>
              <li>We'll contact you to discuss your project</li>
              <li>We'll provide a customized solution and quote</li>
            </ul>

            <p>If you have any urgent questions, feel free to contact us directly:</p>
            <p>📞 <strong>Phone:</strong> +92 1233218777</p>
            <p>📧 <strong>Email:</strong> info@solartechpro.com</p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; font-size: 14px;">
                Best regards,<br>
                <strong>The SolarTechPro Team</strong><br>
                Opposite Haji Gul Plaza, Mardan, KPK, Pakistan<br>
                www.solartechpro.com
              </p>
            </div>
          </div>
        </div>
      `,
    };

    // Send confirmation to customer
    await transporter.sendMail(customerMailOptions);
    console.log('✅ Confirmation email sent to customer');

    res.status(200).json({ 
      success: true, 
      message: 'Message sent successfully! We have sent a confirmation email to your inbox.' 
    });

  } catch (error) {
    console.error('❌ Contact form error:', error);
    
    // More specific error messages
    if (error.code === 'EAUTH') {
      return res.status(500).json({ 
        success: false, 
        message: 'Email configuration error. Please check your email credentials.' 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send message. Please try again later or contact us directly.' 
    });
  }
});

module.exports = router;