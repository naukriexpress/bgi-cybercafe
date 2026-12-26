import fs from "node:fs/promises";
const CONFIG_PATH = "js/config.js";
const SUPABASE_CONFIG = await fs.readFile(CONFIG_PATH, "utf8");
const URL = SUPABASE_CONFIG.match(/SUPABASE_URL:\s*"([^"]+)"/)?.[1];
const KEY = SUPABASE_CONFIG.match(/SUPABASE_ANON_KEY:\s*"([^"]+)"/)?.[1];

if (!URL || !KEY) throw new Error("Could not read Supabase URL/public key from js/config.js");

async function readTable(table, query) {
  const params = new URLSearchParams(query);
  const endpoint = `${URL}/rest/v1/${table}?${params.toString()}`;
  const response = await fetch(endpoint, {
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, Accept: "application/json" }
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Supabase read failed for ${table}: HTTP ${response.status} ${detail}`);
  }
  return response.json();
}

const manifestPath = "data/content-snapshot-manifest.json";
const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
const expected = manifest.baseline_counts || {};

const [governmentDetailsSource, governmentDirectoryHtml] = await Promise.all([
  fs.readFile("js/government-link-details.js", "utf8"),
  fs.readFile("government-links.html", "utf8")
]);
const governmentAssignment = governmentDetailsSource.indexOf("window.GOVERNMENT_LINK_DETAILS");
if (governmentAssignment < 0) throw new Error("Could not locate the saved government guide data.");
const governmentEquals = governmentDetailsSource.indexOf("=", governmentAssignment);
const governmentGuides = JSON.parse(
  governmentDetailsSource.slice(governmentEquals + 1).trim().replace(/;\\s*$/, "")
);
const governmentGuideCount = Object.keys(governmentGuides).length;
const governmentResourceCardCount = (
  governmentDirectoryHtml.match(/class=["'][^"']*\\bgov-resource-card\\b[^"']*["']/g) || []
).length;
if (!governmentGuideCount || !governmentResourceCardCount) {
  throw new Error("Government directory snapshot is incomplete; refusing to refresh GitHub snapshots.");
}
if (governmentGuideCount < Number(expected.government_link_detail_guides || 0)) {
  throw new Error("Government guide count is lower than the saved baseline; refusing to overwrite snapshots.");
}
if (governmentResourceCardCount < Number(expected.government_directory_resource_cards || 0)) {
  throw new Error("Government directory card count is lower than the saved baseline; refusing to overwrite snapshots.");
}

const [settingsRows, serviceRows, newsRows, documentRows] = await Promise.all([
  readTable("settings", "select=*&id=eq.1"),
  readTable("services", "select=*&order=sort_order.asc"),
  readTable("news", "select=*&order=published_at.desc"),
  readTable("master_documents", "select=name&order=sort_order.asc")
]);

// Never replace a larger known-good GitHub snapshot with an incomplete or permission-limited DB response.
if (!settingsRows.length) throw new Error("Supabase returned no site settings; refusing to overwrite snapshots.");
if (serviceRows.length < Number(expected.homepage_service_records || 0)) {
  throw new Error(`Supabase returned ${serviceRows.length} services, fewer than the saved GitHub baseline (${expected.homepage_service_records}); snapshots were not changed.`);
}
if (newsRows.length < Number(expected.homepage_news_snapshot || 0)) {
  throw new Error(`Supabase returned ${newsRows.length} notices, fewer than the saved GitHub baseline (${expected.homepage_news_snapshot}); snapshots were not changed.`);
}
if (documentRows.length < Number(expected.master_document_labels || 0)) {
  throw new Error(`Supabase returned ${documentRows.length} master document labels, fewer than the saved GitHub baseline (${expected.master_document_labels}); snapshots were not changed.`);
}

const row = settingsRows[0];
const settings = {
  siteName: row.site_name,
  tagline: row.tagline,
  ticker: row.ticker,
  whatsappNumber: row.whatsapp_number,
  address: row.address,
  hours: row.hours,
  jobsUrl: row.jobs_url || "https://www.naukriexpress.space/"
};

const services = serviceRows.map(s => ({
  id: s.id,
  icon: s.icon || "📄",
  title: s.title,
  tagline: s.tagline || "",
  description: s.description || "",
  youtube: s.youtube || "",
  documents: s.documents || [],
  tags: s.tags || [],
  detailContent: s.detail_content || { documents: [], guidelines: [], points: [], notes: "", extraSections: [] }
}));
const news = newsRows.map(n => ({
  id: n.id,
  title: n.title,
  summary: n.summary || "",
  body: n.body || "",
  source_url: n.source_url || "",
  published_at: n.published_at
}));
const masterDocuments = documentRows.map(d => d.name);

const homepage = {
  news,
  services: services.map(({ detailContent, ...service }) => service),
  settings
};
const details = { settings, services };

const staticServiceIds = services.map(s => s.id);
const staticNewsIds = news.map(n => n.id);

const sitemapPath = "sitemap-static.xml";
let sitemap = await fs.readFile(sitemapPath, "utf8");
const existingUrls = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]));
const xmlEscape = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const newUrls = [
  "https://www.bgicybercafe.world/sitemap.html",
  ...services.map(s => "https://www.bgicybercafe.world/service.html?id=" + encodeURIComponent(s.id)),
  ...news.map(n => "https://www.bgicybercafe.world/news-detail.html?id=" + encodeURIComponent(n.id))
].filter(url => !existingUrls.has(url));
if (newUrls.length) {
  const entries = newUrls.map(url => "  <url><loc>" + xmlEscape(url) + "</loc></url>").join("\n");
  if (!sitemap.includes("</urlset>")) throw new Error("Static sitemap XML is incomplete; refusing to overwrite it.");
  sitemap = sitemap.replace("</urlset>", entries + "\n</urlset>");
}

manifest.snapshot_date = new Date().toISOString().slice(0, 10);
manifest.baseline_counts = {
  ...manifest.baseline_counts,
  homepage_service_records: services.length,
  full_service_detail_records: services.length,
  master_document_labels: masterDocuments.length,
  homepage_news_snapshot: news.length,
  government_link_detail_guides: governmentGuideCount,
  government_directory_resource_cards: governmentResourceCardCount
};
manifest.github_snapshot_files = [...new Set([
  ...(manifest.github_snapshot_files || []),
  "js/site-data.js",
  "js/service-data.js",
  "data/master-documents.json",
  "data/sitemap-static-service-ids.json",
  "data/sitemap-static-news-ids.json",
  "sitemap-static.xml"
])];
manifest.storage_policy = manifest.storage_policy || {};
manifest.storage_policy.baseline_content =
  `All current website pages and baseline content are version-controlled in GitHub, including ${services.length} service records, ${governmentResourceCardCount} government directory resource cards and ${governmentGuideCount} government/public-service detail guides.`;
manifest.notes = [
  `The GitHub snapshot was refreshed from Supabase on ${manifest.snapshot_date}: ${services.length} service records, ${news.length} notice records and ${masterDocuments.length} master-document labels.`,
  `Government directory resource cards (${governmentResourceCardCount}) and government/public-service detail guides (${governmentGuideCount}) remain version-controlled in GitHub.`,
  "The sitemap includes all exported static service/news detail URLs; sitemap-live.xml excludes those saved IDs and lists only later Supabase records.",
  "The export does not edit AdSense scripts, publisher IDs, ads.txt or advertising configuration."
];

const files = new Map([
  ["js/site-data.js", "/* GitHub snapshot of current site settings, service cards and notices. Future admin additions also remain live in Supabase. */\nwindow.CC_INITIAL_DATA = " + JSON.stringify(homepage, null, 2) + ";\n"],
  ["js/service-data.js", "/* GitHub snapshot of complete service details. Future admin-created services continue to load from Supabase. */\nwindow.CC_SERVICE_DATA = " + JSON.stringify(details, null, 2) + ";\n"],
  ["data/master-documents.json", JSON.stringify({ masterDocuments }, null, 2) + "\n"],
  ["data/sitemap-static-service-ids.json", JSON.stringify(staticServiceIds, null, 2) + "\n"],
  ["data/sitemap-static-news-ids.json", JSON.stringify(staticNewsIds, null, 2) + "\n"],
  [sitemapPath, sitemap],
  [manifestPath, JSON.stringify(manifest, null, 2) + "\n"]
]);

let changed = 0;
for (const [path, content] of files) {
  let existing = "";
  try { existing = await fs.readFile(path, "utf8"); } catch {}
  if (existing !== content) {
    await fs.writeFile(path, content);
    console.log(`Updated ${path}`);
    changed++;
  } else {
    console.log(`Unchanged ${path}`);
  }
}
console.log(`Snapshot sync finished. Services: ${services.length}; news: ${news.length}; master documents: ${masterDocuments.length}; new sitemap URLs: ${newUrls.length}; files changed: ${changed}.`);
