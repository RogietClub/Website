# Rogiet Club website

A one-page site, hosted free on GitHub Pages. The "What's on" posters come from a Google Drive folder, so updating events never means touching this code.

```
index.html          the page (text, layout, styles)
posters.js          the poster row – paste the feed URL on line 3
assets/             crest, monogram, favicon, social share image
apps-script/Code.gs the poster feed – runs in the club's Google account
```

Everything belongs to the club accounts: GitHub (code and hosting), the club Gmail (Drive folder and poster feed), and the domain.

---

## 1. Put the site on GitHub Pages

1. Signed in to the **club** GitHub account, create a new **public** repository, e.g. `website`.
2. **Add file → Upload files** and drag in everything in this folder (keep the `assets` and `apps-script` folders). Commit.
3. **Settings → Pages**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`. Save.
4. After a minute or two the site is live at `https://<club-account>.github.io/website/`. At this point the poster row says "Event posters are coming soon": that's expected until step 2 is done.

## 2. Poster feed (Google Drive + Apps Script)

All of this is done signed in to the **club Gmail** account (stnpc1@gmail.com).

**The folder**
1. In Google Drive, create a folder for the posters (the club uses one called `Website Posters`).
2. Share it: under *General access* choose **Anyone with the link – Viewer** (the website needs this to show the images).
3. Share it with **Natalie's own Google account** as **Editor**. Don't give her the club Gmail login.
4. Open the folder and copy its ID: the long string after `/folders/` in the address bar.

**The script**
1. Go to <https://script.google.com> → **New project**. Name it `Rogiet Club poster feed`.
2. Delete what's there, paste in the whole of `apps-script/Code.gs`, and put the folder ID in `FOLDER_ID` on line 18.
3. Pick `testFeed` from the function menu and press **Run**. Google asks for permission the first time: allow it (it's the club's own script reading the club's own Drive). The log should list the posters in the folder.
4. **Deploy → New deployment** → type **Web app**. *Execute as*: **Me**. *Who has access*: **Anyone**. Deploy and copy the **Web app URL** (ends in `/exec`).
5. In GitHub, open `posters.js`, click the pencil, paste the URL in place of `PASTE_APPS_SCRIPT_URL_HERE` on line 3, and commit.

If you change the script later: **Deploy → Manage deployments → edit (pencil) → Version: New version**. That keeps the same URL, so the website doesn't need changing.

## 3. Point your domain at it

1. GitHub: **Settings → Pages → Custom domain**: enter `www.<your-domain>` and save.
2. At your domain registrar's DNS settings:
   - `CNAME` record: name `www` → value `<club-account>.github.io`
   - Four `A` records for the bare domain (name `@`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Remove any old A/CNAME records for `@` and `www` that point elsewhere.
3. DNS can take a few hours. Once GitHub shows the domain as verified, tick **Enforce HTTPS**.

## 4. Test before you announce it

- [ ] Natalie uploads a real poster from her phone, named with a date. It appears on the site within 5 minutes.
- [ ] A poster with yesterday's date doesn't appear.
- [ ] Tapping a poster opens it full size; Close works.
- [ ] Check the page on a phone: menu wraps, posters scroll, map loads.
- [ ] Email and Facebook links open the right places.

Then: add the website to the Facebook page's *About* section, and to the club's Google Business Profile with the opening hours.

## 5. Changing text later

Open `index.html` in GitHub, click the pencil, edit the words, commit. The live site updates in a minute or two. Opening hours appear in three places in `index.html`: the gold strip, the "Find us" table, and the `openingHoursSpecification` block near the top (that one is for Google) – change all three.

---

## For Natalie: adding a poster

1. Make your poster as usual.
2. Save it to the **Website Posters** folder in Google Drive (Drive app → **+** → Upload).
3. **Start the file name with the event date**, then the name:

   `2026-12-19 Christmas Party.jpg`
   (`19-12-2026 Christmas Party.jpg` works too)

That's it. It shows on the website within 5 minutes and comes off by itself the day after the event. A poster without a date in its name stays up for 30 days.

JPG or PNG works best. Portrait posters fit the row best. To take a poster down early, delete it from the folder.
