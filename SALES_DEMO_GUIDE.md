# Harbor Blue Bistro Demo Guide (Sales)

## 1) Links to open during demo
Use your deployed base URL and add these paths:

- Guest rating flow: `/app/review.html?card=AVA001`
- Dashboard: `/app/dashboard.html`
- Admin panel: `/app/admin.html`

Example local URLs:

- `http://127.0.0.1:4173/app/review.html?card=AVA001`
- `http://127.0.0.1:4173/app/dashboard.html`
- `http://127.0.0.1:4173/app/admin.html`

## 2) Important: how to reach Admin (no button on guest flow)
There is no admin button on the guest page by design.

To open Admin while demoing:
1. Click the browser address bar.
2. Replace the end of the URL with `admin.html`.
3. Press Enter.

Example:
- From: `/app/review.html?card=AVA001`
- To: `/app/admin.html`

## 3) Admin login
- Password: `demo123`
- If needed, click **Show Hint** on the admin login screen.

## 4) 5-minute demo talk track (recommended)
1. Open `review.html?card=AVA001` and say: “This is what your guest sees at the table.”
2. Tap **4 stars** to show private recovery path.
3. Type quick feedback and tap **Send**.
4. Show thank-you confirmation (manager-notified message).
5. Re-open `review.html?card=AVA001` and tap **5 stars**.
6. Show that top ratings route to Google Maps.
7. Open `dashboard.html` to show team metrics, conversion, and feedback tracking.
8. Retype URL to `admin.html`, sign in, and show:
   - review threshold (4 or 5)
   - public review URL setting
   - team/card management

## 5) Reset before each demo
To reset sample data:
- Open `dashboard.html`
- Click **Reset Demo Dataset**

This ensures every new demo starts from clean sample numbers.

## 6) What to say to owners (short version)
- “Guests rate in seconds.”
- “Lower ratings go private so you can recover the experience quickly.”
- “Higher ratings can be routed to public review channels.”
- “Managers get immediate visibility and team-level analytics.”
