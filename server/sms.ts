import twilio from 'twilio';
import { Order } from '../src/types';

// Lazy initialization of the twilio client to prevent crashes if keys are not defined on startup
let twilioClient: any = null;

function getTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  
  if (!accountSid || !authToken) {
    return null;
  }
  
  if (!twilioClient) {
    try {
      twilioClient = twilio(accountSid, authToken);
    } catch (err) {
      console.error('[Twilio SMS] Failed to initialize Twilio client:', err);
    }
  }
  return twilioClient;
}

/**
 * Sends a confirmation SMS text message to the customer when they successfully submit an order checkout.
 * Relies on Twilio credentials in environment variables:
 * - TWILIO_ACCOUNT_SID
 * - TWILIO_AUTH_TOKEN
 * - TWILIO_PHONE_NUMBER
 * 
 * If credentials are not present, it simulates the SMS in the server log console, providing a seamless
 * developer fallback experience.
 */
export async function sendOrderConfirmationSms(order: Order): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const client = getTwilioClient();
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;
  
  const formattedItems = order.items.map(item => `${item.name} (x${item.quantity})`).join(', ');
  
  const messageBody = `Hi ${order.customerName}, your SwiftCom order ${order.id} was placed successfully! Items: ${formattedItems}. Grand Total: GHS ${order.totalAmount.toLocaleString()}. Track live shipping with tracking code: ${order.trackingNumber}. Thank you!`;

  // Always print the simulated SMS in the server log so developers can easily test it.
  console.log('\n======================================================');
  console.log('📱 [TWILIO SMS OUTBOX GATEWAY]');
  console.log(`To:          ${order.phoneNumber}`);
  console.log(`From Number: ${fromNumber || 'NOT CONFIGURING (FALLBACK)'}`);
  console.log(`Content:     "${messageBody}"`);
  console.log('======================================================\n');

  if (!client || !fromNumber) {
    console.warn('[Twilio SMS] Twilio is not fully configured (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER). Standard SMS simulation logged above.');
    return { 
      success: false, 
      error: 'Twilio is not configured. Outbox simulated in server terminal.' 
    };
  }

  try {
    // Normalise phone numbers to E.164. For Ghana, standard mobile phone starts with 02 or 05, etc.
    let to = order.phoneNumber.trim();
    // Strip space or dashes
    to = to.replace(/[\s\-\(\)]/g, '');
    
    if (!to.startsWith('+')) {
      if (to.startsWith('0')) {
        to = `+233${to.substring(1)}`;
      } else if (to.startsWith('233')) {
        to = `+${to}`;
      } else {
        // Fallback to Ghana country code if it doesn't look like an international number
        to = `+233${to}`;
      }
    }

    const message = await client.messages.create({
      body: messageBody,
      from: fromNumber,
      to: to
    });

    console.log(`[Twilio SMS] Twilio SMS dispatched successfully! message SID: ${message.sid}`);
    return { success: true, messageId: message.sid };
  } catch (error: any) {
    console.error('[Twilio SMS] Failed to dispatch real Twilio SMS:', error);
    return { success: false, error: error.message || String(error) };
  }
}
