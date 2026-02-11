export default async function handler(req, res) {
  // Handle OPTIONS request for CORS
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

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

    // Get environment variables
    const YOUR_EMAIL = process.env.YOUR_EMAIL;
    const RESEND_API_KEY = process.env.RESEND_API_KEY;

    // Check if environment variables are set
    if (!YOUR_EMAIL || !RESEND_API_KEY) {
      console.error('Missing environment variables');
      return res.status(500).json({ 
        success: false, 
        message: 'Server configuration error' 
      });
    }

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
    const emailResponse = await fetch('https://api.resend.com/emails', {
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

    const emailResult = await emailResponse.json();

    if (!emailResponse.ok) {
      console.error('Resend API error:', emailResult);
      throw new Error(emailResult.message || 'Failed to send email');
    }

    console.log('Email sent successfully:', emailResult);
    
    return res.status(200).json({ 
      success: true, 
      message: 'Report submitted successfully' 
    });

  } catch (error) {
    console.error('Error in handler:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to submit report' 
    });
  }
}