# Firebase Functions Setup for Gym Management System

## Overview
This directory contains Firebase Cloud Functions for automated tasks like birthday messages.

## Prerequisites
1. Upgrade your Firebase project to the Blaze (pay-as-you-go) plan
2. Install Firebase CLI: `npm install -g firebase-tools`
3. Login to Firebase: `firebase login`

## Installation

1. Initialize Firebase Functions in your project:
```bash
firebase init functions
```

2. Select your Firebase project when prompted

3. Choose TypeScript as the language

4. Install dependencies:
```bash
cd functions
npm install
```

## Environment Variables

In the Firebase Console:
1. Navigate to Functions > Configuration
2. Add the following secrets:
```bash
firebase functions:config:set twilio.account_sid="YOUR_TWILIO_ACCOUNT_SID"
firebase functions:config:set twilio.auth_token="YOUR_TWILIO_AUTH_TOKEN"
firebase functions:config:set twilio.phone_number="YOUR_TWILIO_PHONE_NUMBER"
```

## Deployment

Deploy all functions:
```bash
firebase deploy --only functions
```

Deploy specific function:
```bash
firebase deploy --only functions:dailyBirthdayCheck
```

## Functions

### dailyBirthdayCheck
- **Schedule**: Runs daily at 9:00 AM (timezone: Asia/Kolkata)
- **Purpose**: Checks for member birthdays and sends SMS wishes
- **Logs**: Check Firebase Console > Functions > Logs

## Testing Locally

Run the emulator:
```bash
npm run serve
```

Trigger scheduled function manually for testing.

## Cost Estimate

- Cloud Functions: ~$0.40 per 1M invocations
- Daily birthday check: ~$0.015/month (1 invocation per day)
- SMS costs via Twilio: Variable based on country (~$0.01 - $0.05 per message)

## Troubleshooting

If functions fail to deploy:
1. Check you're on Firebase Blaze plan
2. Verify all environment variables are set
3. Check function logs for errors
4. Ensure Firestore indexes are created

## Security

- Never commit Twilio credentials to version control
- Use Firebase Functions Config or Secret Manager for sensitive data
- Limit function execution regions to reduce costs
