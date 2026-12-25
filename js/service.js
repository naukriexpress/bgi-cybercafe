(function () {
  const target = document.getElementById("detail");
  const id = new URLSearchParams(location.search).get("id");
  if (!id) {
    target.innerHTML = "<h1>Service not found</h1><p>Choose a service from the home page.</p>";
    target.setAttribute("aria-busy", "false");
    return;
  }
  const safe = value => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const setMeta = (kind, key, value) => {
    let node = document.querySelector('meta[' + kind + '="' + key + '"]');
    if (!node) { node = document.createElement("meta"); node.setAttribute(kind, key); document.head.append(node); }
    node.content = String(value ?? "");
  };
  const ogImage = "https://www.bgicybercafe.world/assets/bgi-cybercafe-og.svg";

  // Render the saved GitHub snapshot first so this page never waits on a network request.
  // The current Supabase service data is requested in the background and replaces it when ready.
  function renderSnapshot(snapshot) {
    try {
      if (!snapshot || !snapshot.settings || !Array.isArray(snapshot.services)) return false;
      const { settings, services } = snapshot;
      const service = services.find(item => item.id === id);
      if (!service) return false;
    document.title = service.title + " | BGI Cybercafe Akola";
    document.querySelector('meta[name="description"]').content = (service.description || service.title).slice(0, 155);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = "https://www.bgicybercafe.world/service.html?id=" + encodeURIComponent(service.id);
    const servicePageUrl = canonical.href;
    const serviceDescription = (service.description || service.tagline || service.title).replace(/\s+/g, " ").slice(0, 300);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", "BGI Cybercafe");
    setMeta("property", "og:locale", "en_IN");
    setMeta("property", "og:title", service.title + " | BGI Cybercafe Akola");
    setMeta("property", "og:description", serviceDescription.slice(0, 200));
    setMeta("property", "og:url", servicePageUrl);
    setMeta("property", "og:image", ogImage);
    setMeta("property", "og:image:secure_url", ogImage);
    setMeta("property", "og:image:type", "image/svg+xml");
    setMeta("property", "og:image:width", "1200");
    setMeta("property", "og:image:height", "630");
    setMeta("property", "og:image:alt", "BGI Cybercafe Akola — Online Forms and Registration Assistance");
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", service.title + " | BGI Cybercafe Akola");
    setMeta("name", "twitter:description", serviceDescription.slice(0, 200));
    setMeta("name", "twitter:image", ogImage);
    const serviceSchema = {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": service.title,
      "description": serviceDescription,
      "url": servicePageUrl,
      "image": ogImage,
      "provider": {
        "@type": "LocalBusiness",
        "name": settings.siteName || "BGI Cybercafe",
        "url": "https://www.bgicybercafe.world/",
        "address": { "@type": "PostalAddress", "addressLocality": "Akola", "addressRegion": "Maharashtra", "addressCountry": "IN" }
      },
      "areaServed": { "@type": "City", "name": "Akola" }
    };
    let serviceLd = document.getElementById("serviceStructuredData");
    if (!serviceLd) { serviceLd = document.createElement("script"); serviceLd.id = "serviceStructuredData"; serviceLd.type = "application/ld+json"; document.head.append(serviceLd); }
    serviceLd.textContent = JSON.stringify(serviceSchema).replace(/</g, "\\u003c");
    const docs = service.documents || [];
    const detail = service.detailContent || {};
    const detailButtons = Array.isArray(detail.documents) ? detail.documents : [];
    const quickLinks = Array.isArray(detail.quickLinks) ? detail.quickLinks.slice(0, 4) : [];
    const allowedQuickColors = ["purple", "blue", "green", "orange", "red", "pink", "teal", "gold"];
    const quickLinkSection = quickLinks.filter(link => link && link.name && /^https:\/\//i.test(link.url || "")).map(link =>
      '<a class="service-quick-link quick-link-' + (allowedQuickColors.includes(link.color) ? link.color : "purple") + '" href="' + safe(link.url) + '" target="_blank" rel="noopener noreferrer">' + safe(link.name) + '</a>'
    ).join("");
    const quickLinksSection = quickLinkSection ? '<nav class="service-quick-links" aria-label="Helpful links">' + quickLinkSection + '</nav>' : "";
    const requiredDocs = Array.isArray(detail.requiredDocuments) ? detail.requiredDocuments : (Array.isArray(detail.documentDetails) ? detail.documentDetails : []);
    const guidelines = Array.isArray(detail.guidelines) ? detail.guidelines : [];
    const points = Array.isArray(detail.points) ? detail.points : [];
    const extraSections = Array.isArray(detail.extraSections) ? detail.extraSections : [];
    const phone = (settings.whatsappNumber || "").replace(/[^0-9]/g, "");
    const message = encodeURIComponent("Hello " + settings.siteName + ", I need assistance with " + service.title + ". Please confirm the current requirements and charges.");
    const pageLink = new URL("service.html?id=" + encodeURIComponent(service.id), location.href).href;
    const shareText = service.title + " | BGI Cybercafe";
    const whatsappIcon = '<svg class="share-icon whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.59 15.13L2 22l4.99-1.32A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.08-1.11l-.29-.17-2.96.79.79-2.88-.19-.3A8 8 0 1 1 12 20Zm4.39-5.93c-.24-.12-1.41-.69-1.63-.77-.22-.08-.38-.12-.54.12-.16.24-.61.77-.75.93-.14.16-.28.18-.52.06a6.55 6.55 0 0 1-1.92-1.18 7.15 7.15 0 0 1-1.33-1.66c-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.41H8.6c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.11.15 1.53.09.47-.07 1.41-.58 1.61-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z"/></svg>';
    const telegramIcon = '<svg class="share-icon telegram-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.5 3.2a1 1 0 0 0-1.06-.18L2.9 9.78a1 1 0 0 0 .06 1.89l4.75 1.58 1.83 5.48a1 1 0 0 0 1.67.39l2.76-2.78 4.44 3.29a1 1 0 0 0 1.58-.62l2.03-14.82a1 1 0 0 0-.52-.99ZM9.29 12.83l8.47-6.1-6.56 7.16-.34 2.27-1.57-3.33Z"/></svg>';
    const videoUrl = service.youtube || "";
    let guide = "";
    try {
      const url = new URL(videoUrl);
      if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtu.be"].includes(url.hostname)) {
        const videoId = url.hostname.includes("youtu.be") ? url.pathname.slice(1) : url.searchParams.get("v");
        if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) guide = '<h2 id="guide">Step-by-step guidance: Form Filling से Certificate तक</h2><div class="video-wrap"><iframe title="Video guide" loading="lazy" src="https://www.youtube-nocookie.com/embed/' + videoId + '" allowfullscreen></iframe></div>';
      }
    } catch (_) {}
    const buttonSection = detailButtons.length ? '<div class="detail-document-buttons" aria-label="Documents">' + detailButtons.map((name, index) => '<a class="detail-document-button" href="#required-documents">' + safe(name) + '</a>').join("") + '</div>' : "";
    const requiredSection = requiredDocs.length ? '<section class="detail-content-section" id="required-documents"><h2>Registration Document Requirements</h2><div class="detail-item-grid">' + requiredDocs.map((item, index) => '<article class="detail-content-card"><span class="detail-number">' + (index + 1) + '</span><div><h3>' + safe(item.title || "") + '</h3><p>' + safe(item.description || "") + '</p></div></article>').join("") + '</div></section>' : ""; 
    const emailChecklist = /gst/i.test(service.title || "") ? '<div class="email-checklist-row"><label class="email-checklist-label" for="validPersonalEmail"><input type="checkbox" id="validPersonalEmail"> <span>Valid Personal Email ID</span></label></div>' : "";
    const guidelineSection = guidelines.length ? '<section class="detail-content-section"><h2>Important Guidelines</h2><ul class="detail-guidelines">' + guidelines.map(item => '<li>' + safe(item) + '</li>').join("") + '</ul></section>' : "";
    const pointsSection = points.length ? '<section class="detail-content-section"><h2>Registration Important Points</h2><div class="detail-item-grid">' + points.map((item, index) => '<article class="detail-content-card"><span class="detail-number">' + (index + 1) + '</span><div><h3>' + safe(item.title || "") + '</h3><p>' + safe(item.description || "") + '</p></div></article>').join("") + '</div></section>' : "";
    const notesSection = detail.notes ? '<section class="detail-content-section detail-notes"><h2>Important Notes</h2><p>' + safe(detail.notes).replace(/\\n/g, "<br>") + '</p></section>' : "";
    const extraSection = extraSections.length ? '<section class="detail-content-section"><h2>' + safe(detail.extraTitle || "Additional Details") + '</h2><div class="detail-item-grid">' + extraSections.map((item, index) => '<article class="detail-content-card"><span class="detail-number">' + (index + 1) + '</span><div><h3>' + safe(item.title || "") + '</h3><p>' + safe(item.description || "") + '</p></div></article>').join("") + '</div></section>' : "";
    const legacyDocs = !detailButtons.length && docs.length ? '<h2 id="documents">Documents listed for this service</h2><ul class="doc-list">' + docs.map(d => '<li>' + safe(d) + '</li>').join("") + '</ul>' : "";
    target.innerHTML = '<h1>' + safe(service.title) + '</h1>' +
      quickLinksSection +
      (service.tagline ? '<p class="service-short-line">' + safe(service.tagline) + '</p>' : '') +
      (service.description ? '<p class="service-intro">' + safe(service.description) + '</p>' : '') +
      buttonSection + requiredSection + emailChecklist + guidelineSection + pointsSection + notesSection + extraSection +
      legacyDocs +
      '<p class="service-disclaimer">Document requirements, eligibility, fees and deadlines can change. Confirm them on the relevant official website before submitting an application. BGI Cybercafe assistance charges, if applicable, are separate from official fees.</p>' +
      guide +
      '<div class="share-row"><strong>Share this page:</strong> ' +
      '<a class="btn btn-outline" href="https://api.whatsapp.com/send?text=' + encodeURIComponent(shareText + " " + pageLink) + '" target="_blank" rel="noopener noreferrer">' + whatsappIcon + ' WhatsApp</a>' +
      '<a class="btn btn-outline" href="https://t.me/share/url?url=' + encodeURIComponent(pageLink) + '&text=' + encodeURIComponent(shareText) + '" target="_blank" rel="noopener noreferrer">' + telegramIcon + ' Telegram</a>' +
      '<button class="btn btn-outline" type="button" id="copyServiceLink">Copy link</button></div>' +
      '<h2 id="apply">Apply with BGI Cybercafe</h2><p>Review the details above, then contact us to confirm the current documents, fees and next steps.</p>' +
      (phone ? '<p><a class="btn btn-primary" href="https://wa.me/' + phone + '?text=' + message + '" target="_blank" rel="noopener noreferrer">Continue on WhatsApp ↗</a></p>' : '<p><a class="btn btn-primary" href="contact.html">Contact Us</a></p>');
    const emailCheckbox = document.getElementById("validPersonalEmail");
    if (emailCheckbox) emailCheckbox.addEventListener("change", () => emailCheckbox.closest(".email-checklist-label")?.classList.toggle("is-checked", emailCheckbox.checked));
    document.getElementById("copyServiceLink").addEventListener("click", async event => {
      try { await navigator.clipboard.writeText(pageLink); event.currentTarget.textContent = "✓ Link copied"; }
      catch (_) { window.prompt("Copy this link:", pageLink); }
    });
    target.setAttribute("aria-busy", "false");
    if (location.hash) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 0);
    return true;
  } catch (error) {
    target.setAttribute("aria-busy", "false");
    target.innerHTML = "<h1>Details unavailable</h1><p>Please try again later or contact us.</p>";
    console.error(error);
    return false;
  }
}

  const staticSnapshot = window.CC_SERVICE_DATA;
  const frozenServiceIds = new Set((staticSnapshot?.services || []).map(service => service.id));
  const renderedFromSnapshot = staticSnapshot ? renderSnapshot(staticSnapshot) : false;
  if (!renderedFromSnapshot) {
    // Leave the HTML skeleton visible while a newly added service is looked up live.
    target.setAttribute("aria-busy", "true");
  }

  function refreshFromSupabase() {
    if (typeof ccLoadDB !== "function") return;
    // Existing service IDs are frozen in GitHub. Only IDs added after this snapshot
    // are read from Supabase, so edits to legacy DB rows cannot replace the saved content.
    ccLoadDB({ settings: true, services: true, masterDocuments: false, news: false })
      .then(liveSnapshot => {
        if (!liveSnapshot || !Array.isArray(liveSnapshot.services)) return;
        if (frozenServiceIds.has(id)) return;

        const liveService = liveSnapshot.services.find(service => service.id === id);
        if (!liveService) {
          if (!renderedFromSnapshot) {
            target.innerHTML = "<h1>Service not found</h1><p>This service may have been removed or has not finished saving. Please return to the services list and try again.</p>";
            target.setAttribute("aria-busy", "false");
          }
          return;
        }

        // Dynamic services still use the same fixed detail-page layout; only the text/data is live.
        renderSnapshot({
          settings: staticSnapshot?.settings || liveSnapshot.settings || {},
          services: [liveService]
        });
      })
      .catch(error => {
        console.warn("Live service refresh unavailable; the saved snapshot remains visible.", error);
        if (!renderedFromSnapshot) {
          target.innerHTML = "<h1>Details are taking longer to load</h1><p>Please check your connection and refresh this page. The service layout is ready, but its latest data could not be retrieved.</p>";
          target.setAttribute("aria-busy", "false");
        }
      });
  }

  // This file can execute before the optional Supabase SDK is ready. The local snapshot
  // has already rendered; update the page as soon as js/data.js announces readiness.
  if (typeof ccLoadDB === "function") refreshFromSupabase();
  else window.addEventListener("cc:data-ready", refreshFromSupabase, { once: true });
})();
