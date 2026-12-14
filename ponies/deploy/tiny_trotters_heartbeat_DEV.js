import 'dotenv/config';

const API_KEY = process.env.TEXTBEE_API_KEY;
const DEVICE_ID = process.env.TEXTBEE_DEVICE_ID;
const MY_PHONE_NUMBER = process.env.TEXTBEE_RECIPIENT_NUMBER; // Include your country code

if (!API_KEY || !DEVICE_ID) {
  throw new Error('Missing TEXTBEE_API_KEY or TEXTBEE_DEVICE_ID in environment variables.');
}

async function sendTextAlert(message) {
  const response = await fetch('https://api.textbee.dev/api/v1/gateway/send-sms', {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      recipients: [MY_PHONE_NUMBER],
      message: message,
      deviceId: DEVICE_ID,
    }),
  });

  if (!response.ok) {
    throw new Error(`TextBee error: ${response.status} ${await response.text()}`);
  }

  console.log('SMS alert sent to your Android phone!');
}

sendTextAlert('Server alert: Check your dashboard.');
