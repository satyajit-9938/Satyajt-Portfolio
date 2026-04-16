/**
 * Email sending function for Netlify
 * Uses Resend API (free service: resend.com)
 * 
 * Setup Instructions:
 * 1. Sign up at https://resend.com (free)
 * 2. Create an API key
 * 3. Add to Netlify environment variables:
 *    - RESEND_API_KEY = your_api_key
 *    - CONTACT_EMAIL = satyajitmishra00007@gmail.com
 */

exports.handler = async function (event, context) {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

  try {
    const { name, email, message } = JSON.parse(event.body);

    // Validate inputs
    if (!name || !email || !message) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required fields' })
      };
    }

    // Check if using Resend API
    const apiKey = process.env.RESEND_API_KEY;
    const contactEmail = process.env.CONTACT_EMAIL || 'satyajitmishra00007@gmail.com';

    if (apiKey) {
      // Send using Resend
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          from: 'Portfolio <onboarding@resend.dev>',
          to: contactEmail,
          reply_to: email,
          subject: `New Portfolio Message from ${name}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #00bcd4;">New Message from Your Portfolio</h2>
              <p><strong>From:</strong> ${escapeHtml(name)}</p>
              <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
              <hr style="border: 1px solid #ddd;">
              <h3>Message:</h3>
              <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(message)}</p>
              <hr style="border: 1px solid #ddd;">
              <p style="color: #888; font-size: 12px;">This email was sent from your portfolio contact form.</p>
            </div>
          `
        })
      });

      if (!response.ok) {
        console.error('Resend API error:', await response.text());
        return {
          statusCode: 500,
          body: JSON.stringify({ error: 'Failed to send email via Resend' })
        };
      }

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: true, message: 'Email sent successfully' })
      };
    } else {
      // Fallback: Send using EmailJS API (requires frontend setup)
      // Return instruction message
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          message: 'Message received. Set up Resend for email delivery.',
          note: 'Configure RESEND_API_KEY environment variable in Netlify'
        })
      };
    }
  } catch (error) {
    console.error('Email function error:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};

// Helper function to escape HTML
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}
