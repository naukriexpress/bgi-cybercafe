(async function () {
  const safe = value => String(value ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const setMeta = (kind, key, value) => {
    let node = document.querySelector('meta[' + kind + '="' + key + '"]');
    if (!node) { node = document.createElement("meta"); node.setAttribute(kind, key); document.head.append(node); }
    node.content = String(value ?? "");
  };
  const ogImage = "https://www.bgicybercafe.world/assets/bgi-cybercafe-og.svg";
  const targetList = document.getElementById("newsList");
  const targetDetail = document.getElementById("newsDetail");

  // Start with the GitHub snapshot so saved notices remain available if Supabase is offline.
  let news = Array.isArray(window.CC_INITIAL_DATA?.news) ? [...window.CC_INITIAL_DATA.news] : [];
  try {
    const live = await ccLoadDB({ settings: false, services: false, masterDocuments: false });
    const savedIds = new Set(news.map(item => item.id));
    news = [...news, ...(live.news || []).filter(item => !savedIds.has(item.id))];
  } catch (error) {
    if (!news.length) {
      const target = targetList || targetDetail;
      if (target) target.innerHTML = "<p>News could not load. Please try again later.</p>";
      console.error(error);
      return;
    }
    console.warn("Using the GitHub news snapshot because Supabase is unavailable.", error);
  }

  news.sort((a, b) => new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime());
  if (targetList) targetList.innerHTML = news.length ? news.map(n =>
    '<article class="service-card news-card"><h2><a href="news-detail.html?id=' + encodeURIComponent(n.id) + '">' + safe(n.title) + '</a></h2><p>' + safe(n.summary || String(n.body || "").slice(0, 180)) + '</p><a href="news-detail.html?id=' + encodeURIComponent(n.id) + '">Read full details →</a></article>'
  ).join("") : "<p>No news published yet.</p>";

  if (targetDetail) {
    const id = new URLSearchParams(location.search).get("id");
    const item = news.find(n => n.id === id);
    if (!item) {
      targetDetail.innerHTML = "<h1>News not found</h1><p>This update may have been removed. Return to the news list.</p><p><a href=\"news.html\">All News</a></p>";
      return;
    }
    document.title = item.title + " | BGI Cybercafe";
    const description = item.summary || item.body || item.title;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.content = description.slice(0,155);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.append(canonical); }
    canonical.href = "https://www.bgicybercafe.world/news-detail.html?id=" + encodeURIComponent(item.id);
    const newsPageUrl = canonical.href;
    const newsDescription = description.replace(/\s+/g, " ").slice(0, 200);
    setMeta("property","og:type","article");
    setMeta("property","og:site_name","BGI Cybercafe");
    setMeta("property","og:locale","en_IN");
    setMeta("property","og:title",item.title + " | BGI Cybercafe");
    setMeta("property","og:description",newsDescription);
    setMeta("property","og:url",newsPageUrl);
    setMeta("property","og:image",ogImage);
    setMeta("property","og:image:width","1200");
    setMeta("property","og:image:height","630");
    setMeta("name","twitter:card","summary_large_image");
    setMeta("name","twitter:title",item.title + " | BGI Cybercafe");
    setMeta("name","twitter:description",newsDescription);
    setMeta("name","twitter:image",ogImage);
    const publishedDate = item.published_at && !Number.isNaN(new Date(item.published_at).getTime()) ? new Date(item.published_at).toISOString() : undefined;
    const newsSchema = {
      "@context":"https://schema.org",
      "@type":"NewsArticle",
      "headline":item.title,
      "description":newsDescription,
      "articleBody":item.body || item.summary || "",
      "datePublished":publishedDate,
      "mainEntityOfPage":newsPageUrl,
      "image":ogImage,
      "publisher":{"@type":"Organization","name":"BGI Cybercafe","url":"https://www.bgicybercafe.world/"}
    };
    let newsLd = document.getElementById("newsStructuredData");
    if (!newsLd) { newsLd = document.createElement("script"); newsLd.id = "newsStructuredData"; newsLd.type = "application/ld+json"; document.head.append(newsLd); }
    newsLd.textContent = JSON.stringify(newsSchema).replace(/</g,"\\u003c");
    let source = "";
    try {
      const link = new URL(item.source_url);
      if (link.protocol === "https:" || link.protocol === "http:") source = '<p><a class="btn btn-outline" href="' + safe(link.href) + '" target="_blank" rel="noopener noreferrer">Open source / full notice ↗</a></p>';
    } catch (_) {}
    const dateText = publishedDate ? new Date(publishedDate).toLocaleDateString("en-IN") : "";
    targetDetail.innerHTML = '<h1>' + safe(item.title) + '</h1>' + (dateText ? '<p>' + safe(dateText) + '</p>' : '') +
      (item.summary ? '<p><strong>' + safe(item.summary) + '</strong></p>' : '') +
      '<div class="news-body">' + safe(item.body || item.summary || "") + '</div>' + source +
      '<p>Check the original source for current dates, eligibility and fees.</p>';
  }
})();
