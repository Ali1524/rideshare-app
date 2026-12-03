# RideHunza

RideHunza is a mobile-first, cross-platform ride-sharing app for communities travelling across Gilgit-Baltistan and Islamabad. It is built with React Native and Expo, so the same app can run on Android, iOS, and the web.

## Run the app

Install dependencies once:

```sh
npm install
```

Start Expo:

```sh
npm start
```

Scan the QR code with Expo Go on an Android or iOS phone, or press `a` / `i` to launch a connected Android emulator / iOS simulator. iOS simulator builds require macOS. To run the browser version, use `npm run web`.

## Try the prototype

- **Passenger:** Search by route and date, open a listing, choose seats, send a booking request, and view its status under **My rides**.
- **Driver:** Open **Profile**, switch to **Driver**, then post rides and accept or decline requests on the dashboard.
- **Moderation:** Switch to **Admin** in the profile to review demo reports, hide a listing, or suspend the demo account.
- Location and date fields use selectable values. Ride and booking changes are held in memory for the current app session.
- **Demo sign-in:** Enter any phone number with at least 10 digits, then use the development-only code `123456`. No SMS is sent.

The sample rides and the profile are for demonstration only. The development OTP is not phone authentication or verification. This prototype does not have a database, persistent storage, live phone/WhatsApp contact, push notifications, or payment processing. It is not production-ready: connect a secured backend before accepting real users or ride requests. In particular, booking approval and seat reservation must be validated atomically on the server, and authentication, role permissions, moderation actions, phone verification, privacy rules, cancellation policy, and local transport requirements need to be established before launch.

## Product direction

The MVP follows the supplied RideHunza brief: driver-approved booking requests, PKR per-seat fares, standardized locations, private vehicle registration details, and no in-app payments. Ratings, live GPS tracking, chat, and smart matching are outside this first version.
