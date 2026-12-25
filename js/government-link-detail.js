(function () {
 const items=window.GOVERNMENT_LINK_DETAILS||{};
 const id=new URLSearchParams(location.search).get("id")||"";
 const x=items[id], root=document.getElementById("guideSections");
 const title=document.getElementById("guideTitle"), intro=document.getElementById("guideIntro");
 const safe=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const setMeta=(kind,key,value)=>{let node=document.querySelector('meta['+kind+'="'+key+'"]');if(!node){node=document.createElement("meta");node.setAttribute(kind,key);document.head.append(node);}node.content=String(value??"");};
 const ogImage="https://www.bgicybercafe.world/assets/bgi-cybercafe-og.svg";
 if(!x||!root){title.textContent="Guide not found";intro.textContent="This guide may have moved. Return to the Government Links directory.";root.innerHTML='<p><a class="btn btn-primary" href="government-links.html">Open Government Links</a></p>';return;}
 document.title=x.title+" | BGI Cybercafe";
 const md=document.querySelector('meta[name="description"]'); if(md)md.content=x.desc;
 const canonical=document.querySelector('link[rel="canonical"]'); if(canonical)canonical.href=location.href;
 setMeta("property","og:type","article");
 setMeta("property","og:site_name","BGI Cybercafe");
 setMeta("property","og:locale","en_IN");
 setMeta("property","og:title",x.title+" | BGI Cybercafe Akola");
 setMeta("property","og:description",x.desc||x.overview);
 setMeta("property","og:url",location.href);
 setMeta("property","og:image",ogImage);
 setMeta("property","og:image:width","1200");
 setMeta("property","og:image:height","630");
 setMeta("name","twitter:card","summary_large_image");
 setMeta("name","twitter:title",x.title+" | BGI Cybercafe Akola");
 setMeta("name","twitter:description",x.desc||x.overview);
 setMeta("name","twitter:image",ogImage);
 const guideSchema={"@context":"https://schema.org","@type":"Article","headline":x.title,"description":x.desc||x.overview,"mainEntityOfPage":location.href,"image":ogImage,"publisher":{"@type":"Organization","name":"BGI Cybercafe","url":"https://www.bgicybercafe.world/"}};
 let guideLd=document.getElementById("guideStructuredData");
 if(!guideLd){guideLd=document.createElement("script");guideLd.id="guideStructuredData";guideLd.type="application/ld+json";document.head.append(guideLd);}
 guideLd.textContent=JSON.stringify(guideSchema).replace(/</g,"\\u003c");
 title.textContent=x.title; intro.textContent=x.overview;
 document.getElementById("guideType").textContent=x.type;
 document.getElementById("guideStatus").textContent=x.status;
 document.getElementById("guideUpdated").textContent=x.updated||"";
 function listSection(head,arr){if(!arr||!arr.length)return"";return '<section class="gov-detail-section"><h2>'+safe(head)+'</h2><ul class="gov-detail-list">'+arr.map(v=>'<li>'+safe(v)+'</li>').join("")+'</ul></section>';}
 let html="";
 html+=listSection("Eligibility and who this is for",x.elig);
 html+=listSection("How to use the official service",x.steps);
 html+=listSection("Documents and information to prepare",x.docs);
 html+=listSection("Important checks before applying",x.notes);
 if(x.links&&x.links.length){html+='<section class="gov-detail-section"><h2>Official portals and important links</h2><div class="gov-detail-links">'+x.links.map(l=>'<a class="gov-resource-link" href="'+safe(l[1])+'" target="_blank" rel="noopener noreferrer">'+safe(l[0])+' <span aria-hidden="true">↗</span><small>'+safe(l[2]||"External link")+'</small></a>').join("")+'</div></section>';}
 if(x.ref&&x.ref[1])html+='<section class="gov-detail-section"><h2>Further reading</h2><p class="gov-detail-muted">This is the third-party reference supplied for the directory update. The guide above is independently rewritten and prioritises official sources where available.</p><p><a class="gov-resource-link" href="'+safe(x.ref[1])+'" target="_blank" rel="noopener noreferrer">'+safe(x.ref[0])+' <span aria-hidden="true">↗</span></a></p></section>';
 root.innerHTML=html;
})();