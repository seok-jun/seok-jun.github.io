// Keep the static reading list when the feed is unavailable.
async function showRecent() {
  const feed = document.querySelector('link[rel="alternate"][type="application/atom+xml"]');
  const response = await fetch(feed.href, { mode: "same-origin", credentials: "omit" });
  if (!response.ok) return;
  const xml = new DOMParser().parseFromString(await response.text(), "application/xml");
  const rows = [];
  for (const entry of xml.querySelectorAll("feed > entry")) {
    const title = entry.querySelector("title")?.textContent.trim();
    const href = entry.querySelector('link[rel="alternate"]')?.getAttribute("href");
    const date = entry.querySelector("published")?.textContent.slice(0, 10);
    if (!title || !href || !/^\d{4}-\d\d-\d\d$/.test(date)) continue;
    const url = new URL(href, feed.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/ai-agent-diary/")) continue;

    const row = document.createElement("li");
    const link = document.createElement("a");
    const time = document.createElement("time");
    link.href = url.pathname;
    time.dateTime = date;
    time.textContent = date.replaceAll("-", ".");
    link.append(title, time);
    row.append(link);
    rows.push(row);
    if (rows.length === 3) break;
  }
  if (rows.length) document.getElementById("posts").replaceChildren(...rows);
}

showRecent().catch(() => { /* The original links remain usable offline. */ });
