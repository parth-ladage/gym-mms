// functions/src/index.ts
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as twilio from 'twilio';

// Initialize Firebase Admin
admin.initializeApp();

const db = admin.firestore();

// Initialize Twilio (credentials from Firebase Functions config)
const twilioAccountSid = functions.config().twilio.account_sid;
const twilioAuthToken = functions.config().twilio.auth_token;
const twilioPhoneNumber = functions.config().twilio.phone_number;

const twilioClient = twilio(twilioAccountSid, twilioAuthToken);

/**
 * Scheduled function that runs daily at 9 AM to check for birthdays
 * and send SMS wishes to members
 */
export const dailyBirthdayCheck = functions
    .region('asia-south1') // Mumbai region
    .pubsub.schedule('0 9 * * *') // Runs at 9:00 AM every day
    .timeZone('Asia/Kolkata') // Indian Standard Time
    .onRun(async (context) => {
        console.log('🎂 Running daily birthday check...');

        const today = new Date();
        const todayMonth = today.getMonth() + 1; // 1-12
        const todayDay = today.getDate(); // 1-31

        try {
            // Get all users (members)
            const usersSnapshot = await db.collection('users')
                .where('role', '==', 'member')
                .get();

            let birthdayCount = 0;
            let messagesSent = 0;

            for (const userDoc of usersSnapshot.docs) {
                const userData = userDoc.data();

                // Check if user has birthday field
                if (!userData.birthday || !userData.mobile) {
                    continue;
                }

                const birthday = userData.birthday.toDate();
                const birthMonth = birthday.getMonth() + 1;
                const birthDay = birthday.getDate();

                // Check if today is the birthday
                if (birthMonth === todayMonth && birthDay === todayDay) {
                    birthdayCount++;

                    const memberName = userData.displayName || 'Member';
                    const message = `Happy Birthday ${memberName}! 🎉 Wishing you a healthy and fit year ahead. Enjoy your special day! - M+ Gym`;

                    try {
                        // Send SMS via Twilio
                        await twilioClient.messages.create({
                            body: message,
                            from: twilioPhoneNumber,
                            to: userData.mobile
                        });

                        messagesSent++;
                        console.log(`✅ Birthday SMS sent to ${memberName} (${userData.mobile})`);
                    } catch (smsError) {
                        console.error(`❌ Failed to send SMS to ${memberName}:`, smsError);
                    }
                }
            }

            console.log(`🎂 Birthday check complete: ${birthdayCount} birthdays found, ${messagesSent} messages sent`);
            return { birthdaysFound: birthdayCount, messagesSent };

        } catch (error) {
            console.error('Error in birthday check:', error);
            throw error;
        }
    });

/**
 * Optional: HTTP endpoint to manually trigger birthday check for testing
 */
export const testBirthdayCheck = functions
    .region('asia-south1')
    .https.onRequest(async (request, response) => {
        console.log('🧪 Manual birthday check triggered...');

        // Insert same logic as dailyBirthdayCheck here
        // Or call the scheduled function logic

        response.send('Birthday check triggered! Check logs for results.');
    });
