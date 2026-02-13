// src/lib/messaging.ts
// Note: Twilio credentials should be kept server-side for security
// This file provides client-side functions that would typically call a backend API

/**
 * Send SMS via backend API (to be implemented with Twilio)
 * In production, create a Firebase Function or backend endpoint
 */
export async function sendSMS(to: string, message: string): Promise<boolean> {
    try {
        // TODO: Replace with actual backend API call
        // Example: await fetch('/api/send-sms', { method: 'POST', body: JSON.stringify({ to, message }) });

        console.log('📱 SMS would be sent to:', to);
        console.log('Message:', message);

        // Simulated delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // In production, this should call a Firebase Function:
        /*
        const response = await fetch('YOUR_FIREBASE_FUNCTION_URL/sendSMS', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to, message })
        });
        return response.ok;
        */

        return true; // Simulated success
    } catch (error) {
        console.error('Error sending SMS:', error);
        return false;
    }
}

/**
 * Send WhatsApp message via backend API (to be implemented with Twilio)
 */
export async function sendWhatsApp(to: string, message: string): Promise<boolean> {
    try {
        // TODO: Replace with actual backend API call
        console.log('📱 WhatsApp would be sent to:', to);
        console.log('Message:', message);

        await new Promise(resolve => setTimeout(resolve, 1000));

        // In production, call Firebase Function
        /*
        const response = await fetch('YOUR_FIREBASE_FUNCTION_URL/sendWhatsApp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to, message })
        });
        return response.ok;
        */

        return true; // Simulated success
    } catch (error) {
        console.error('Error sending WhatsApp:', error);
        return false;
    }
}

/**
 * Replace template variables with actual values
 */
export function replaceTemplateVariables(
    template: string,
    variables: Record<string, string>
): string {
    let result = template;

    Object.entries(variables).forEach(([key, value]) => {
        const placeholder = `{${key}}`;
        result = result.replace(new RegExp(placeholder, 'g'), value);
    });

    return result;
}

/**
 * Get default message templates
 */
export function getDefaultTemplates() {
    return {
        expiryWarning: {
            name: 'Membership Expiry Warning',
            type: 'expiry' as const,
            content: 'Hi {name}, your membership ({planName}) will expire on {expiryDate}. Renew now to continue your fitness journey!',
            variables: ['{name}', '{planName}', '{expiryDate}']
        },
        expired: {
            name: 'Membership Expired',
            type: 'expiry' as const,
            content: 'Hi {name}, your membership has expired. We miss you! Renew today and get back on track.',
            variables: ['{name}']
        },
        birthday: {
            name: 'Birthday Wishes',
            type: 'birthday' as const,
            content: 'Happy Birthday {name}! 🎉 Wishing you a healthy and fit year ahead. Enjoy your special day!',
            variables: ['{name}']
        },
        welcome: {
            name: 'Welcome Message',
            type: 'welcome' as const,
            content: 'Welcome to our gym, {name}! We\'re excited to have you. Your {planName} membership starts on {startDate}.',
            variables: ['{name}', '{planName}', '{startDate}']
        }
    };
}
