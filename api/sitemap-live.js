const SUPABASE_URL = "https://vyuxfwibjlxiyplvbwgi.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_tbDwEcDrQCpjCJPYo3AyNg_Cmf2YdER";
const STATIC_SERVICE_IDS = new Set(require("../data/sitemap-static-service-ids.json"));
const STATIC_NEWS_IDS = new Set(require("../data/sitemap-static-news-ids.json"));
const SITE_ORIGIN = "https://www.bgicybercafe.world";
const SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9";

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function fetchAllIds(table) {
  if (table !== "services" && table !== "news") throw new Error("Unsupported sitemap table");
  const rows = [];
  const pageSize = 1000;
  for (let start = 0; start < 10000; start += pageSize) {
    const url = new URL(SUPABASE_URL + "/rest/v1/" + table);
    url.searchParams.set("select", "id");
    url.searchParams.set("limit", String(pageSize));
    const response = await fetch(url.toString(), {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Accept: "application/json",
        Range: start + "-" + (start + pageSize - 1)
      }
    });
    if (!response.ok) throw new Error("Sitemap data query failed for " + table + " (" + response.status + ")");
    const page = await response.json();
    if (!Array.isArray(page)) throw new Error("Unexpected sitemap response for " + table);
    rows.push(...page);
    if (page.length < pageSize) break;
  }
  return rows;
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300, stale-while-revalidate=3600");
  try {
    const [serviceRows, newsRows] = await Promise.all([
      fetchAllIds("services"),
      fetchAllIds("news")
    ]);
    const urls = [];
    const seen = new Set();
    const addUrl = url => {
      if (!seen.has(url)) { seen.add(url); urls.push(url); }
    };
    for (const row of serviceRows) {
      const id = String(row.id || "").trim();
      if (!id || STATIC_SERVICE_IDS.has(id) || !/^[A-Za-z0-9._-]{1,160}$/.test(id)) continue;
      addUrl(SITE_ORIGIN + "/service.html?id=" + encodeURIComponent(id));
    }
    for (const row of newsRows) {
      const id = String(row.id || "").trim();
      if (!id || STATIC_NEWS_IDS.has(id) || !/^[A-Za-z0-9._-]{1,160}$/.test(id)) continue;
      addUrl(SITE_ORIGIN + "/news-detail.html?id=" + encodeURIComponent(id));
    }
    const body = '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="' + SITEMAP_NS + '">\n' +
      urls.map(url => "  <url><loc>" + xmlEscape(url) + "</loc></url>").join("\n") +
      "\n</urlset>\n";
    res.statusCode = 200;
    res.end(body);
  } catch (error) {
    // The static sitemap remains available if Supabase is temporarily offline.
    res.statusCode = 503;
    res.setHeader("Retry-After", "300");
    res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="' + SITEMAP_NS + '"></urlset>\n');
    console.error("Live sitemap unavailable:", error.message);
  }
};
