# Email Management System - Sitarahub

A comprehensive email management system with template management, contact management, and bulk email sending capabilities.

## Features

1. **Email API Integration**
   - Integrated with SendGrid API for sending and receiving emails
   - SendGrid Inbound Parse webhook for receiving emails
   - Support for dynamic template variables
   - Email logging and tracking
   - Inbox functionality to view received emails

2. **Template Management**
   - Create, edit, and delete email templates
   - Support for dynamic variables (e.g., `{{firstName}}`, `{{lastName}}`)
   - Template preview functionality

3. **Template Storage**
   - SQLite database for secure template storage
   - Full CRUD operations for templates

4. **Contact Management**
   - Add, edit, and delete contacts
   - Categorize contacts into groups
   - Filter contacts by category

5. **Bulk Email Sending**
   - Send emails to entire categories or selected contacts
   - Template variable customization
   - Test email functionality before bulk sending
   - Email sending status tracking

## Technology Stack

- **Backend**: Node.js + Express
- **Frontend**: React
- **Database**: SQLite (better-sqlite3)
- **Email Service**: SendGrid
- **Styling**: CSS3 with modern design

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- SendGrid account (for email sending)

### Setup Steps

1. **Clone or navigate to the project directory**

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Configure environment variables**
   - Copy `.env.example` to `.env`
   - Add your SendGrid API key:
     ```
     SENDGRID_API_KEY=your_sendgrid_api_key_here
     FROM_EMAIL=noreply@yourdomain.com
     PORT=5000
     ```

5. **Get SendGrid API Key**
   - Sign up at [SendGrid](https://sendgrid.com/)
   - Go to Settings > API Keys
   - Create a new API key with "Mail Send" permissions
   - Add the key to your `.env` file

6. **Initialize the database**
   - The database will be automatically created on first run
   - Database file: `server/database/email_manager.db`

## Running the Application

### Development Mode

1. **Start the backend server**
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:5000`

2. **Start the frontend (in a new terminal)**
   ```bash
   npm run client
   ```
   Frontend will run on `http://localhost:3000`

### Production Mode

1. **Build the frontend**
   ```bash
   npm run build
   ```

2. **Start the server**
   ```bash
   npm start
   ```

## Usage Guide

### Creating Email Templates

1. Navigate to "Templates" in the navigation menu
2. Click "+ New Template"
3. Fill in:
   - Template Name
   - Subject (use `{{variableName}}` for dynamic content)
   - Body (use `{{variableName}}` for dynamic content)
   - Available Variables (optional, comma-separated)
4. Click "Create"

**Example Template:**
- Subject: `Welcome {{firstName}}!`
- Body: `Hello {{firstName}} {{lastName}}, welcome to our platform!`

### Managing Contacts

1. Navigate to "Contacts"
2. Click "+ New Contact"
3. Fill in email and optional name fields
4. Assign to a category (optional)
5. Click "Create"

### Creating Categories

1. Navigate to "Categories"
2. Click "+ New Category"
3. Enter category name and description
4. Click "Create"

### Sending Bulk Emails

1. Navigate to "Send Bulk Email"
2. Select a template
3. Choose send mode:
   - **Send to Category**: Send to all contacts in a category
   - **Select Individual Contacts**: Choose specific contacts
4. (Optional) Add template variables
5. (Optional) Send a test email first
6. Click "Send Bulk Email"

### Viewing Email Logs

1. Navigate to "Email Logs"
2. View all sent emails with status and timestamps

### Receiving Emails (Inbox)

1. Navigate to "Inbox" in the navigation menu
2. View all received emails
3. Click on an email to read it
4. Unread emails are highlighted with a blue indicator

**Setting up SendGrid Inbound Parse:**

1. Go to SendGrid Dashboard → Settings → Inbound Parse
2. Add a new hostname or use an existing one
3. Set the destination URL to: `http://your-domain.com/webhook/inbound`
4. Or use the generic endpoint: `POST /webhook/receive` for testing

**For local development/testing:**
- Use a service like ngrok to expose your local server: `ngrok http 5000`
- Point SendGrid Inbound Parse to your ngrok URL: `https://your-ngrok-url.ngrok.io/webhook/inbound`

## API Endpoints

### Templates
- `GET /api/templates` - Get all templates
- `GET /api/templates/:id` - Get a template
- `POST /api/templates` - Create a template
- `PUT /api/templates/:id` - Update a template
- `DELETE /api/templates/:id` - Delete a template

### Contacts
- `GET /api/contacts` - Get all contacts (optional: `?categoryId=xxx`)
- `GET /api/contacts/:id` - Get a contact
- `POST /api/contacts` - Create a contact
- `PUT /api/contacts/:id` - Update a contact
- `DELETE /api/contacts/:id` - Delete a contact

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get a category
- `POST /api/categories` - Create a category
- `PUT /api/categories/:id` - Update a category
- `DELETE /api/categories/:id` - Delete a category

### Emails
- `POST /api/emails/send-bulk` - Send bulk emails
- `POST /api/emails/send-test` - Send a test email
- `GET /api/emails/logs` - Get email logs

### Inbox (Received Emails)
- `GET /api/inbox` - Get all received emails
- `GET /api/inbox/:id` - Get a specific received email
- `PUT /api/inbox/:id/read` - Mark email as read
- `DELETE /api/inbox/:id` - Delete a received email
- `GET /api/inbox/stats/unread` - Get unread email count

### Webhooks
- `POST /webhook/inbound` - SendGrid Inbound Parse webhook endpoint
- `POST /webhook/receive` - Generic webhook endpoint for receiving emails (for testing)

## Project Structure

```
Sitarahub/
├── server/
│   ├── database/
│   │   └── db.js          # Database initialization
│   ├── routes/
│   │   ├── templates.js   # Template routes
│   │   ├── contacts.js    # Contact routes
│   │   ├── categories.js  # Category routes
│   │   └── emails.js      # Email sending routes
│   ├── services/
│   │   └── emailService.js # Email service (SendGrid)
│   └── index.js           # Express server
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API service layer
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── .env.example           # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Notes

- The database is automatically created on first run
- Make sure your SendGrid account is verified
- The FROM_EMAIL must be a verified sender in SendGrid
- Template variables are automatically replaced with contact information (firstName, lastName, email)
- Bulk emails are sent with a small delay between each to avoid rate limiting

## Troubleshooting

### Email sending fails
- Verify your SendGrid API key is correct
- Ensure your FROM_EMAIL is verified in SendGrid
- Check SendGrid account limits

### Database errors
- Ensure write permissions in the `server/database/` directory
- Delete `email_manager.db` to reset the database

### Frontend not connecting to backend
- Ensure backend is running on port 5000
- Check CORS settings if accessing from different origin

## License

ISC

