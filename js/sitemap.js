(function () {
  const safe = value => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pageItems = [
    ["Home","index.html","Main BGI Cybercafe website"],
    ["All Online Services","index.html#services","Browse every cybercafe service"],
    ["Government & Public Service Directory","government-links.html","Government portals, schemes and public services"],
    ["News & Notices","news.html","Latest public notices and updates"],
    ["About Us","about.html","About BGI Cybercafe"],
    ["Contact Us","contact.html","Address and contact information"],
    ["Disclaimer","disclaimer.html","Website disclaimer"],
    ["Terms & Conditions","terms.html","Terms of use"],
    ["Privacy Policy","privacy-policy.html","Privacy information"],
    ["Sitemap","sitemap.html","Human-readable website sitemap"],
    ["XML Sitemap Index","sitemap.xml","Complete XML sitemap index"],
    ["Static XML Sitemap","sitemap-static.xml","GitHub-hosted static sitemap"]
  ];
  const services = (window.CC_INITIAL_DATA?.services || []).map(item => ({
    title: item.title,
    href: "service.html?id=" + encodeURIComponent(item.id),
    meta: item.tagline || "Service details and required documents"
  }));
  const news = (window.CC_INITIAL_DATA?.news || []).map(item => ({
    title: item.title,
    href: "news-detail.html?id=" + encodeURIComponent(item.id),
    meta: item.published_at ? new Date(item.published_at).toLocaleDateString("en-IN") : "Notice details"
  }));
  const guides = Object.values(window.GOVERNMENT_LINK_DETAILS || {}).map(item => ({
    title: item.title,
    href: "government-link-detail.html?id=" + encodeURIComponent(item.id),
    meta: [item.type, item.status].filter(Boolean).join(" · ")
  }));
  const groups = [
    { id: "sitemapPages", items: pageItems.map(([title,href,meta])=>({title,href,meta})) },
    { id: "sitemapServices", items: services },
    { id: "sitemapGovernment", items: guides },
    { id: "sitemapNews", items: news }
  ];
  const search = document.getElementById("sitemapSearch");
  const noResults = document.getElementById("sitemapNoResults");
  const stats = document.getElementById("sitemapStats");
  function paint() {
    const q = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    for (const group of groups) {
      const target = document.getElementById(group.id);
      const matches = group.items.filter(item => !q || (item.title + " " + item.meta + " " + item.href).toLocaleLowerCase().includes(q));
      target.innerHTML = matches.map(item =>
        '<a class="sitemap-link" href="' + safe(item.href) + '"><strong>' + safe(item.title) + '</strong><small>' + safe(item.meta) + '</small></a>'
      ).join("") || '<p class="sitemap-empty">No entries in this section.</p>';
      target.closest(".sitemap-section").hidden = matches.length === 0;
      visible += matches.length;
    }
    noResults.hidden = visible !== 0;
    stats.textContent = visible + " matching links · " + services.length + " services · " + guides.length + " government/public-service guides · " + news.length + " saved notices";
  }
  search.addEventListener("input", paint);
  paint();
})();
