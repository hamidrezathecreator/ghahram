# قهرم

A Persian one-way gift app: `/` sends a short message, and `/setup` registers one device to receive it.

## Run Locally

1. Use Node.js 22 and run `npm ci`.
2. Copy `.env.example` to `.env.local` if it doesn't already exist, and fill in the values. Use a real contact email for `VAPID_SUBJECT`.
3. Run `npm run dev` and open `http://localhost:3000`. The local server uses whichever Cloudflare KV namespace you configure. Use a separate namespace for testing if you don't want to replace the live receiver.

The sender uses `SEND_SECRET` as her code; the receiver uses `REGISTER_SECRET`. The only build-time browser variable is `NEXT_PUBLIC_VAPID_PUBLIC_KEY`. Keep the original spec and all filled environment files out of Git.

## Deploy and Test

1. Import the repo into Vercel with the Next.js preset, repo root, default commands, and Node.js 22.x. In the Vercel project’s **Settings → Environment Variables**, add the values from `.env.local` to **Production**. This is a one-time setup; subsequent Git deployments use the saved variables. Keep `.env.local` out of Git and redeploy if you change the variables in Vercel.
2. Open `/setup` on the receiving device, enter its code, and allow notifications. Only the last registered device receives notifications. After registration or switching devices, wait a minute or more for Cloudflare KV propagation.
3. Try the immediate test and then the 20-second delayed test with the screen locked and VPN off. Repeat on Wi-Fi and mobile data. Test a Persian message from `/` and an empty one. Success means the push service accepted the notification, not that it was displayed or read.
4. Connect the final `.ir` domain before giving the app away. Register his Android again on the new domain. On her iPhone, open the final address in Safari, use **Add to Home Screen**, launch the icon, and enter her code. She does not need to allow notifications.
5. If you test on a PC after configuring his phone, register the Android again before handing over the app.

The app stores no message history. The receiving browser and device may display notification text on the lock screen.
