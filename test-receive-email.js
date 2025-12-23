// Test script to demonstrate email receiving functionality
const axios = require('axios');

const API_URL = 'http://localhost:5000';

async function testReceiveEmail() {
  console.log('Testing email receiving functionality...\n');

  // Test 1: Send a test email via webhook
  console.log('1. Sending test email via /webhook/receive endpoint...');
  try {
    const emailData = {
      from: 'sender@example.com',
      to: 'inbox@yourdomain.com',
      subject: 'Test Email - Email Receiving Works!',
      text: 'This is a test email to verify that the email receiving functionality is working correctly.',
      html: '<p>This is a <strong>test email</strong> to verify that the email receiving functionality is working correctly.</p>'
    };

    const response = await axios.post(`${API_URL}/webhook/receive`, emailData);
    console.log('✅ Email received successfully!');
    console.log('Response:', response.data);
    console.log(`Email ID: ${response.data.emailId}\n`);
  } catch (error) {
    console.error('❌ Error receiving email:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return;
  }

  // Test 2: Check inbox
  console.log('2. Checking inbox for received emails...');
  try {
    const inboxResponse = await axios.get(`${API_URL}/api/inbox`);
    const emails = inboxResponse.data;
    console.log(`✅ Found ${emails.length} email(s) in inbox\n`);
    
    if (emails.length > 0) {
      console.log('Latest email:');
      console.log(`  From: ${emails[0].from}`);
      console.log(`  To: ${emails[0].to}`);
      console.log(`  Subject: ${emails[0].subject}`);
      console.log(`  Received: ${emails[0].received_at}`);
      console.log(`  Read: ${emails[0].read ? 'Yes' : 'No'}\n`);
    }
  } catch (error) {
    console.error('❌ Error checking inbox:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }

  // Test 3: Check unread count
  console.log('3. Checking unread email count...');
  try {
    const statsResponse = await axios.get(`${API_URL}/api/inbox/stats/unread`);
    console.log(`✅ Unread emails: ${statsResponse.data.unreadCount}\n`);
  } catch (error) {
    console.error('❌ Error checking stats:', error.message);
  }

  console.log('\n✅ Email receiving functionality test completed!');
  console.log('\nTo view emails in the UI:');
  console.log('1. Open http://localhost:3000 in your browser');
  console.log('2. Click on "Inbox" in the navigation menu');
  console.log('3. You should see the test email there!');
}

// Run the test
testReceiveEmail().catch(console.error);

