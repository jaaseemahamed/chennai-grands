# Admin dashboard setup

The admin dashboard uses Firebase Authentication; it does not store a password in the app.

1. In Firebase Console, enable **Authentication → Sign-in method → Email/Password** and create an account for `jaseemahamed2004@gmail.com`.
2. Add the following match block inside the existing Firestore rules `match /databases/{database}/documents` block. Merge it with the current rules rather than replacing them, so existing booking and user rules remain intact:

   ```text
   function isCgrAdmin() {
     return request.auth != null
       && request.auth.token.email == "jaseemahamed2004@gmail.com";
   }

   match /propertyCatalog/{propertyId} {
     allow read: if true;
     allow create, update, delete: if isCgrAdmin();
   }
   ```

3. In Firebase Console, enable **Storage** if it is not already enabled, then add this match block inside the existing Storage rules:

   ```text
   function isCgrAdmin() {
     return request.auth != null
       && request.auth.token.email == "jaseemahamed2004@gmail.com";
   }

   match /propertyCatalog/{propertyId}/{imageName} {
     allow read: if true;
     allow create, update: if isCgrAdmin()
       && request.resource.size < 10 * 1024 * 1024
       && request.resource.contentType.matches("image/.*");
   }
   ```

4. Publish the rules. Then sign in at `/admin/` with the Firebase account. Listing reads are public so changes show on both property pages; only the configured admin account can edit listings or upload images.

## Booking notifications

Booking notifications are sent by a Cloud Function when a booking is saved in Firestore. The Telegram bot token is kept in Firebase Secret Manager and is not included in the website bundle.

1. Revoke the previously exposed Telegram bot token with BotFather and create a replacement. Do not add the replacement token to source code or a `VITE_` variable. The old token may remain in Git history, so removing it from the latest source does not revoke it.
2. Install and authenticate the Firebase CLI if needed:

   ```powershell
   npx firebase-tools login
   ```

3. From the project folder, set the secrets. The CLI prompts for each value; enter them there, not in source files:

   ```powershell
   npx firebase-tools functions:secrets:set TELEGRAM_BOT_TOKEN --project chennai-grand-residency
   npx firebase-tools functions:secrets:set TELEGRAM_CHAT_ID --project chennai-grand-residency
   ```

4. Deploy the function:

   ```powershell
   npx firebase-tools deploy --only functions --project chennai-grand-residency
   ```

Cloud Functions deployment requires the Firebase project to use the Blaze billing plan. Check expected charges before enabling billing. Bookings saved only to a visitor's local browser storage cannot trigger a server notification.
