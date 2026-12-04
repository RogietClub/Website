/**
 * Rogiet Club – poster feed for the website.
 *
 * Lists the posters in one Google Drive folder and returns the upcoming ones
 * as JSON. The website reads this feed and shows the posters in the
 * "What's on" row. Past events drop off automatically.
 *
 * File naming (set by whoever uploads the poster):
 *   2026-12-19 Christmas Party.jpg   (year-month-day, recommended)
 *   19-12-2026 Christmas Party.jpg   (day-month-year also works)
 *   19-12-26 Christmas Party.jpg     (two-digit year also works)
 * A poster stays up until the end of its date (UK time).
 * A poster with no date in its name stays up for UNDATED_DAYS after upload.
 *
 * Setup: see README.md, section "2. Poster feed".
 */

const FOLDER_ID = '1ee3q4RtRmJqZjcdwy5zPYc45RYQ-0nix'; // the long ID at the end of the folder's Drive link
const TZ = 'Europe/London';
const UNDATED_DAYS = 30;
const MAX_POSTERS = 24;
const CACHE_SECONDS = 300; // new posters appear on the site within 5 minutes
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

function doGet(e) {
  const params = (e && e.parameter) || {};
  if (params.img) return imageData_(params.img);
  return json_({ posters: listPosters_() });
}

function listPosters_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('posters');
  if (cached) return JSON.parse(cached);

  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  const posters = [];
  const files = DriveApp.getFolderById(FOLDER_ID).getFiles();

  while (files.hasNext()) {
    const file = files.next();
    if (file.isTrashed()) continue;
    const type = file.getMimeType();
    if (!/^image\//.test(type) && type !== MimeType.PDF) continue;

    const parsed = parseName_(file.getName());
    const created = file.getDateCreated();
    const showUntil = parsed.date ||
      Utilities.formatDate(new Date(created.getTime() + UNDATED_DAYS * 864e5), TZ, 'yyyy-MM-dd');
    if (showUntil < today) continue;

    posters.push({
      id: file.getId(),
      title: parsed.title,
      date: parsed.date,            // 'yyyy-MM-dd' or null
      created: created.getTime()
    });
  }

  // Dated posters first, soonest first; undated ones after, newest first.
  posters.sort(function (a, b) {
    if (a.date && b.date) return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
    if (a.date) return -1;
    if (b.date) return 1;
    return b.created - a.created;
  });

  const result = posters.slice(0, MAX_POSTERS).map(function (p) {
    return { id: p.id, title: p.title, date: p.date };
  });
  cache.put('posters', JSON.stringify(result), CACHE_SECONDS);
  return result;
}

function parseName_(name) {
  const base = name.replace(/\.[^.]+$/, '').trim();
  let m, y, mo, d, rest;

  if ((m = base.match(/^(\d{4})[-_. ](\d{1,2})[-_. ](\d{1,2})(?!\d)(.*)$/))) {
    y = +m[1]; mo = +m[2]; d = +m[3]; rest = m[4];
  } else if ((m = base.match(/^(\d{1,2})[-_. ](\d{1,2})[-_. ](\d{4}|\d{2})(?!\d)(.*)$/))) {
    d = +m[1]; mo = +m[2]; y = +m[3]; rest = m[4];
    if (y < 100) y += 2000;
  }

  let date = null;
  if (y) {
    const check = new Date(y, mo - 1, d);
    if (check.getFullYear() === y && check.getMonth() === mo - 1 && check.getDate() === d) {
      date = y + '-' + pad_(mo) + '-' + pad_(d);
    } else {
      rest = base; // not a real date: treat the whole name as the title
    }
  } else {
    rest = base;
  }

  const title = (rest || '').replace(/[_]+/g, ' ').replace(/^[\s\-–:]+/, '').trim();
  return { date: date, title: title || 'Coming up' };
}

/** Fallback for the website if Google blocks the direct image link. */
function imageData_(id) {
  try {
    const file = DriveApp.getFileById(id);
    if (!inFolder_(file)) return json_({ error: 'not found' });
    const blob = file.getMimeType() === MimeType.PDF ? file.getThumbnail() : file.getBlob();
    const bytes = blob.getBytes();
    if (bytes.length > MAX_IMAGE_BYTES) return json_({ error: 'too large' });
    return json_({ mime: blob.getContentType(), data: Utilities.base64Encode(bytes) });
  } catch (err) {
    return json_({ error: 'not found' });
  }
}

function inFolder_(file) {
  const parents = file.getParents();
  while (parents.hasNext()) {
    if (parents.next().getId() === FOLDER_ID) return true;
  }
  return false;
}

function pad_(n) { return (n < 10 ? '0' : '') + n; }

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Run this once from the editor to check the feed before deploying. */
function testFeed() {
  CacheService.getScriptCache().remove('posters');
  Logger.log(JSON.stringify(listPosters_(), null, 2));
}
