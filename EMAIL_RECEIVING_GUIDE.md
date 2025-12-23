# Email Receiving Guide

## ✅ Current Status: FULLY FUNCTIONAL

The email receiving functionality is **fully implemented and working**. You can receive emails right now!

## 📧 Integrated APIs

### 1. **SendGrid API** (Primary Integration)
   - **Sending Emails**: ✅ Fully integrated
     - Uses SendGrid Mail Send API
     - Requires: `SENDGRID_API_KEY` in `.env` file
   
   - **Receiving Emails**: ✅ Fully integrated
     - Uses SendGrid Inbound Parse webhook
     - Endpoint: `POST /webhook/inbound`
     - Automatically processes emails sent to your domain

## 🚀 How to Receive Emails RIGHT NOW

### Option 1: Test Endpoint (Works Immediately - No Setup Required)

You can receive emails immediately using the test endpoint:

```bash
POST http://localhost:5000/webhook/receive
Content-Type: application/json

{
  "from": "sender@example.com",
  "to": "recipient@yourdomain.com",
  "subject": "Test Email",
  "text": "Email body text",
  "html": "<p>Email body HTML</p>"
}
```

**Test it now:**
```bash
node test-receive-email.js
```

### Option 2: SendGrid Inbound Parse (Production Setup)

For receiving real emails from external senders:

1. **Setup SendGrid Inbound Parse:**
   - Go to SendGrid Dashboard → Settings → Inbound Parse
   - Click "Add Host & URL"
   - Configure:
     - **Subdomain**: Choose a subdomain (e.g., `mail.yourdomain.com`)
     - **Destination URL**: `http://your-domain.com/webhook/inbound`
     - **Check "POST the raw, full MIME message"** (optional)

2. **For Local Development:**
   - Use ngrok: `ngrok http 5000`
   - Use the ngrok URL in SendGrid: `https://your-ngrok-url.ngrok.io/webhook/inbound`

3. **How it works:**
   - When someone sends an email to `anything@mail.yourdomain.com`
   - SendGrid forwards it to your webhook endpoint
   - Your application receives and stores it in the inbox

## 📬 Viewing Received Emails

### In the UI:
1. Open `http://localhost:3000` in your browser
2. Click **"Inbox"** in the navigation menu
3. You'll see all received emails
4. Click on any email to read it
5. Unread emails are highlighted with a blue indicator

### Via API:
```bash
# Get all received emails
GET http://localhost:5000/api/inbox

# Get unread count
GET http://localhost:5000/api/inbox/stats/unread

# Mark as read
PUT http://localhost:5000/api/inbox/:id/read

# Delete email
DELETE http://localhost:5000/api/inbox/:id
```

## 🧪 Test It Now

Run the test script:
```bash
node test-receive-email.js
```

This will:
1. Send a test email via the webhook
2. Verify it was received
3. Show you the email in the inbox
4. Display unread count

## 📋 API Endpoints Summary

### Email Receiving:
- `POST /webhook/inbound` - SendGrid Inbound Parse webhook
- `POST /webhook/receive` - Generic test endpoint

### Inbox Management:
- `GET /api/inbox` - Get all received emails
- `GET /api/inbox/:id` - Get specific email
- `PUT /api/inbox/:id/read` - Mark as read
- `DELETE /api/inbox/:id` - Delete email
- `GET /api/inbox/stats/unread` - Get unread count

## ✨ Features

- ✅ Receive emails via webhook
- ✅ Store emails in database
- ✅ View emails in inbox UI
- ✅ Mark emails as read/unread
- ✅ Delete emails
- ✅ Unread count tracking
- ✅ Auto-refresh inbox (every 30 seconds)
- ✅ Support for HTML and text emails
- ✅ Email metadata (from, to, subject, date)

## 🔧 Configuration

No additional configuration needed! The receiving functionality works out of the box.

For production email receiving:
1. Set up SendGrid Inbound Parse (see Option 2 above)
2. Point it to your webhook URL
3. Emails will automatically appear in your inbox!

## 📝 Notes

- The inbox automatically refreshes every 30 seconds
- Emails are stored in `server/database/data.json`
- The system supports both HTML and plain text emails
- SendGrid Inbound Parse handles email parsing automatically

