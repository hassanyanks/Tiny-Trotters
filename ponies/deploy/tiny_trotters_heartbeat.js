import 'dotenv/config';

const API_KEY = process.env.TEXTBEE_API_KEY;
const DEVICE_ID = process.env.TEXTBEE_DEVICE_ID;
const MY_PHONE_NUMBER = process.env.TEXTBEE_RECIPIENT_NUMBER; // Include your country code

if (!API_KEY || !DEVICE_ID) {
  throw new Error('Missing TEXTBEE_API_KEY or TEXTBEE_DEVICE_ID in environment variables.');
}

/**
 * Sends a text alert to your phone using Pushover's Free Tier
 * @param {string} title - The header of the alert
 * @param {string} messageText - The main text body
 */
async function sendPhoneAlert(title, messageText) {

  try {
    const response = await fetch('https://api.textbee.dev/api/v1/gateway/send-sms', {
      method: 'POST',
      headers: {
        'x-api-key': API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipients: [MY_PHONE_NUMBER],
        title: title,
        message: messageText,
        deviceId: DEVICE_ID,
      }),
    });

    if (response.ok) {
      console.log(`${timeStamp()}:  📱 Alert successfully pushed to your phone!`);
    } else {
      console.error(`${timeStamp()}:  ❌ API error:', await response.text()`);
    }
  } catch (error) {
    console.error(`${timeStamp()}:  ❌ Network error sending push notification:`, error);
  }
}

function timeStamp() {

  const now = new Date(); // or new Date(yourTimestamp)

  const formatted = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23' // Ensures midnight is 00:00 instead of 24:00
  }).format(now).replace(',', '');

  // Example output: "2026-12-16 13:09"
  return formatted;
}

/**
 * The monitor task
 */
async function periodicWebsitePing(url) {
  try {
    const response = await fetch(url, { method: 'GET' });
    console.log( `response:  ${response.status}`)
    if (!response.ok) {
      await sendPhoneAlert('🚨 SITE ERROR', `${url} returned status: ${response.status}`);
    } else {
      // Optional: Send a success log text once an hour to confirm it's running
      await sendPhoneAlert('✅ SITE HEALTHY', `${url} is online. Status: ${response.status}`);
    }
  } catch (error) {
    await sendPhoneAlert('🚨 SITE DOWN', `Cannot reach ${url}. Reason: ${error.message}`);
  }
}

console.log('initiating notifications...');
const INTERVAL = 60 * 60 * 1000; //every 30 minutes
const trotters_url = process.env.TINY_TROTTERS_URI;
console.log(`tiny trotters url:  ${trotters_url}`)
setInterval(() => periodicWebsitePing(trotters_url), INTERVAL);
