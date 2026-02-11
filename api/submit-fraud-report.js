// Vercel Serverless Function for sending fraud report emails
// This file should be placed in: /api/submit-fraud-report.js

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  try {
    const {
      name,
      address,
      dob,
      phone,
      fraudsterContact,
      howLongKnown,
      totalPaid,
      complaints
    } = req.body;

    // Your email configuration
    const YOUR_EMAIL = process.env.YOUR_EMAIL; // We'll set this in Vercel dashboard
    const RESEND_API_KEY = process.env.RESEND_API_KEY; // We'll use Resend.com for sending

    // Create email content
    const emailBody = `
=================================
CRIMINAL FRAUD REPORT
=================================

Name: ${name || 'Not provided'}
Address: ${address || 'Not provided'}
Date of Birth: ${dob || 'Not provided'}
Phone: ${phone || 'Not provided'}

Contact of Fraudsters:
${fraudsterContact || 'Not provided'}

How Long Known:
${howLongKnown || 'Not provided'}

Total Amount Paid:
${totalPaid || 'Not provided'}

Complaints:
${complaints || 'Not provided'}

=================================
Submitted on: ${new Date().toLocaleString()}
=================================
    `;

    // Send email using Resend API
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Fraud Reports <onboarding@resend.dev>',
        to: [YOUR_EMAIL],
        subject: 'New Criminal Fraud Report Submitted',
        text: emailBody
      })
    });

    if (response.ok) {
      return res.status(200).json({ 
        success: true, 
        message: 'Report submitted successfully' 
      });
    } else {
      throw new Error('Failed to send email');
    }

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Failed to submit report' 
    });
  }
}