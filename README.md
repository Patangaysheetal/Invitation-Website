# Varsha & Vinay — engagement invitation website

**What's in this folder**

| File | What it is |
|---|---|
| `index.html` | The invitation. Guests pull a string to part the jasmine curtain, then swipe through 6 chapters, each with its own small reveal: Couple, Blessing (light the diya, then tap the rings to reveal the couple and both families), Date (scratch the gold), Venue (draw the route), Help (open the envelope) and Photos. The dock at the bottom jumps to any chapter, and **Details** (top left) shows everything on one sheet. EN / తెలుగు switch at the top. |
| `photos.html` | The live photo wall. Guests upload photos and everyone sees them. It also has the "notify me when the official photos are ready" form. |
| `config.js` | **The only file you normally edit.** The photo-wall link, the couple artwork, optional venue photos and the site link. |
| `assets/` | Pictures, styles and shared code. Your artwork is `assets/couple.jpg`. |
| `apps-script/Code.gs` | The free backend (Google Drive + Google Sheets) for the photo wall and the notify list. |

Want to look at it on your computer? Double-click `index.html`. Everything works except the photo wall, which only saves photos once step 2 is done.

---

## 1 · Put it online with GitHub Pages (free, about 5 minutes)

1. Sign in at **github.com** → **+** (top right) → **New repository**.
   - Name: `varsha-vinay` · Visibility: **Public** · **Create repository**.
2. On the new repo page click **uploading an existing file**. Drag in **everything inside this folder**, including the `assets` and `apps-script` folders. Then click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute your link appears at the top of that page, like
   `https://YOUR-USERNAME.github.io/varsha-vinay/`

**Make the WhatsApp/iMessage link preview show the card:** open `index.html` on GitHub (pencil icon to edit). Find
`<meta property="og:image" content="assets/og-image.jpg">` and change the content to the full link, e.g.
`https://YOUR-USERNAME.github.io/varsha-vinay/assets/og-image.jpg`. Commit.

## 2 · Switch on the photo wall + notify list (free, about 10 minutes)

Use a **personal Gmail account**. Some work/school accounts block public sharing.

1. Go to **script.google.com** → **New project**. Delete the sample code, paste everything from `apps-script/Code.gs`, and click **Save** (name it "Varsha Vinay photo wall").
2. In the toolbar choose the function **`setup`** and click **Run**. Google asks for permission: **Review permissions** → choose your account → *Advanced* → **Go to … (unsafe)** → **Allow**.
   (It says "unsafe" only because it's your own unpublished script.) This creates:
   - a Drive folder **"Varsha & Vinay — Guest Photos (#ForeVVer)"**, where every uploaded photo lands
   - a Google Sheet **"Varsha & Vinay — Official photo notifications"**, where sign-ups land
3. Click **Deploy → New deployment** → gear icon → **Web app**.
   - *Execute as:* **Me** · *Who has access:* **Anyone** → **Deploy**.
4. Copy the **Web app URL** (it starts with `https://script.google.com/macros/s/…/exec`).
5. Open `config.js` and paste it between the quotes: `photoWallUrl: "https://script.google.com/macros/s/…/exec",`
   Save, and re-upload `config.js` to GitHub (repo → **Add file → Upload files**).

That's it. Open `photos.html` on your phone, upload a test photo, and it should appear on the wall (and in the Drive folder).

- **Remove a photo:** delete it from the Drive folder. It disappears from the wall within a minute.
- **After the event:** download the whole Drive folder to keep every guest photo.
- **When the official album is ready:** open the Sheet. Every row is a guest who asked to be told.
- **If you change Code.gs later:** Deploy → **Manage deployments** → edit → *Version: New version* → Deploy. The URL stays the same.

## 3 · Pictures

- **Couple artwork:** it's `assets/couple.jpg`. To change it, replace that file (same name), or put a new file in `assets` and change `coupleImage` in `config.js`.
- **Venue photos (optional):** only use photos you took or that the venue has OK'd. Put them in `assets` (e.g. `venue-1.jpg`) and list them in `config.js`:
  `venuePhotos: ["assets/venue-1.jpg", "assets/venue-2.jpg"],`
  They appear as a swipeable strip in the Venue chapter. The "Venue photos" button always opens the Google Maps listing's own gallery.

## Good to know

- **Venue:** Cherry Oaks Farm House, 9774+HQ, Road, near Chilkoor, Moinabad, Peddamangalaram, Hyderabad, Telangana 501504, India. The details are the Google Maps listing. Apple Maps doesn't list the venue, so its button drops a pin at the same coordinates (17.3638974, 78.2569306).
- **Calendar:** the calendar buttons block 9:25–11:25 AM on 16 December (Hyderabad time). Change `20261216T055500Z` in `index.html` if you want a different end time.
- **Sound:** the soft bell when the curtain opens is generated in the browser, with no audio files. Guests can mute it with the speaker button.
- **Opening again:** "Watch the opening again" in the Photos chapter replays the curtain.
- **Direct links to a chapter:** add `#couple`, `#blessing`, `#date`, `#venue`, `#help` or `#photos` to the link (e.g. `…/varsha-vinay/#venue`). This skips the curtain and opens that chapter, which is handy for sending someone just the directions.
