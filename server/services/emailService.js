const sgMail = require('@sendgrid/mail');

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

/**
 * Replace template variables with actual values
 */
function replaceTemplateVariables(template, variables = {}) {
  let subject = template.subject;
  let body = template.body;

  // Replace variables in format {{variableName}}
  Object.keys(variables).forEach(key => {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    subject = subject.replace(regex, variables[key] || '');
    body = body.replace(regex, variables[key] || '');
  });

  return { subject, body };
}

/**
 * Send a single email
 */
async function sendEmail(to, subject, body, fromEmail = null) {
  try {
    const from = fromEmail || process.env.FROM_EMAIL || 'noreply@example.com';
    
    const msg = {
      to,
      from,
      subject,
      html: body,
    };

    await sgMail.send(msg);
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      message: error.message || 'Failed to send email',
      error: error.response?.body || error
    };
  }
}

/**
 * Send bulk emails
 */
async function sendBulkEmails(recipients, template, variables = {}) {
  const results = [];
  
  for (const recipient of recipients) {
    // Merge recipient-specific variables with template variables
    const mergedVariables = { ...variables, ...recipient.variables };
    
    // Replace template variables
    const { subject, body } = replaceTemplateVariables(template, mergedVariables);
    
    // Send email
    const result = await sendEmail(
      recipient.email,
      subject,
      body
    );
    
    results.push({
      email: recipient.email,
      ...result
    });
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return results;
}

module.exports = {
  sendEmail,
  sendBulkEmails,
  replaceTemplateVariables
};

