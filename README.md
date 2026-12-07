# Vinay & Varsha — engagement invitation website

**What's in this folder**

| File | What it is |
|---|---|
| `index.html` | The invitation. Guests pull a string to part the jasmine curtain, then swipe through 6 chapters, each with its own small reveal: Couple (tap their names for a shower of flowers), Blessing (opens by itself: flowers shower on Vinayakudu, then the couple and both families appear), Date (two taps on the gold open the card), Venue (the route draws itself), Help (the envelope opens itself) and Photos. The dock at the bottom jumps to any chapter, and **Quick info** (top left) shows the date, venue and contacts on one sheet. EN / తెలుగు switch at the top. |
| `photos.html` | The live photo wall. Guests upload photos and everyone sees them. It also has the "notify me when the official photos are ready" form. |
| `config.js` | **The only file you normally edit.** The photo-wall link and the site link. |
| `Code.gs` | The free backend (Google Drive + Google Sheets) for the photo wall and the notify list. It goes into Google Apps Script, not into the website (it's harmless on GitHub too). |
| `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | The **home-screen app** pieces: the V² app icon, the app name, and a helper that keeps a copy so the invitation still opens with a weak signal. Nothing to edit; just upload them with the rest. |
| everything else | Pictures, styles and shared code. |

All files sit side by side in one folder (no sub-folders), so uploading to GitHub can't break anything.

Want to look at it on your computer? Double-click `index.html`. Everything works except the photo wall, which only saves photos once step 2 is done.

---

## 1 · Your site on GitHub Pages

Live link: **https://patangaysheetal.github.io/Invitation-Website/** (repository `Patangaysheetal/Invitation-Website`, Pages from branch `main`, folder `/ (root)`).

**To update it:** open the repository → **Add file → Upload files** → drag in the changed files → **Commit changes**. Files with the same name are replaced. Give it a minute, then refresh the link.

**Custom domain:** leave the "Custom domain" box in Settings → Pages empty unless you have bought a real domain (e.g. from Namecheap or GoDaddy). An invented name breaks the github.io link.

The WhatsApp/iMessage link preview card (`og-image.jpg`) is already pointed at this link.

## 2 · Switch on the photo wall + notify list (free, about 10 minutes)

Use a **personal Gmail account**. Some work/school accounts block public sharing.

1. Go to **script.google.com** → **New project**. Delete the sample code, paste everything from `Code.gs`, and click **Save** (name it "Vinay Varsha photo wall").
2. In the toolbar choose the function **`setup`** and click **Run**. Google asks for permission: **Review permissions** → choose your account → *Advanced* → **Go to … (unsafe)** → **Allow**.
   (It says "unsafe" only because it's your own unpublished script.) This creates:
   - a Drive folder **"Vinay & Varsha — Guest Photos (#ForeVVer)"**, where every uploaded photo lands
   - a Google Sheet **"Vinay & Varsha — Official photo notifications"**, where sign-ups land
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

- **Couple chapter:** there's no artwork — guests tap Vinay and Varsha's names for a shower of flowers.

## Good to know

- **Venue:** Cherry Oaks Farm House, 9774+HQ, Road, near Chilkoor, Moinabad, Peddamangalaram, Hyderabad, Telangana 501504, India. The details are the Google Maps listing. Apple Maps doesn't list the venue, so its button drops a pin at the same coordinates (17.3638974, 78.2569306).
- **Calendar:** the calendar buttons block 9:25–11:25 AM on 16 December (Hyderabad time). Change `20261216T055500Z` in `index.html` if you want a different end time.
- **Sound:** the soft bell when the curtain opens is generated in the browser, with no audio files. Guests can mute it with the speaker button.
- **Home-screen app:** guests tap **Save this invitation to your phone** (last chapter) or **Add to home screen** (in Quick info). Android shows its own "Install" box; iPhone shows three simple steps (Safari → Share → Add to Home Screen). The icon then opens the invitation full screen, like an app. It always loads the newest upload when there's internet; if the signal is weak it opens the copy saved from the last visit.
- **Opening again:** "Watch the opening again" in the Photos chapter replays the curtain.
- **Direct links to a chapter:** add `#couple`, `#blessing`, `#date`, `#venue`, `#help` or `#photos` to the link (e.g. `https://patangaysheetal.github.io/Invitation-Website/#venue`). This skips the curtain and opens that chapter, which is handy for sending someone just the directions.
