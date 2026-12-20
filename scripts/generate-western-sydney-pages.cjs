// Generate real, individually crawlable HTML entry points from the same production app.
const fs = require("node:fs");
const path = require("node:path");
const areas = require("../src/lib/western-sydney-areas.json");
const build = path.resolve(__dirname, "../build");
const source = fs.readFileSync(path.join(build, "index.html"), "utf8");
const origin = "https://splitspro.com.au";
const escapeHtml = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const routes = new Set();

for (const area of areas) {
  if (!/^[a-z0-9-]+$/.test(area.slug) || routes.has(area.slug)) throw new Error("Invalid or duplicate area slug: " + area.slug);
  routes.add(area.slug);
  const url = origin + "/air-conditioning/" + area.slug + "/";
  let html = source.replace(/<title(?:\s[^>]*)?>[\s\S]*?<\/title>/i, '<title>' + escapeHtml(area.title) + '</title>');
  // Replace global homepage SEO tags, retaining tracking and business identity.
  html = html.replace(/<meta\b[^>]*>/gi, tag => {
    const match = tag.match(/\b(?:name|property)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const key = match && (match[1] || match[2] || match[3]);
    return ["description", "keywords", "og:title", "og:description", "og:url"].includes(key) ? "" : tag;
  }).replace(/<link\b[^>]*\brel\s*=\s*(?:"canonical"|'canonical'|canonical)[^>]*>/gi, "");
  const schema = {
    "@context": "https://schema.org", "@type": "Service", "@id": url + "#service",
    name: "Air conditioning installation in " + area.name,
    serviceType: ["Split system installation", "Ducted air conditioning", "Air conditioning cleaning and repairs"],
    provider: { "@id": origin + "/#business" },
    areaServed: { "@type": "Place", name: area.name, address: { "@type": "PostalAddress", addressLocality: area.name, addressRegion: "NSW", addressCountry: "AU", ...(area.postcode ? { postalCode: area.postcode } : {}) } },
    url
  };
  const head = [
    '<meta data-rh="true" name="description" content="' + escapeHtml(area.description) + '">',
    '<meta data-rh="true" property="og:title" content="' + escapeHtml(area.title) + '">',
    '<meta data-rh="true" property="og:description" content="' + escapeHtml(area.description) + '">',
    '<meta data-rh="true" property="og:url" content="' + url + '">',
    '<link data-rh="true" rel="canonical" href="' + url + '">',
    '<script data-rh="true" type="application/ld+json">' + JSON.stringify(schema).replace(/</g, "\\u003c") + '</script>'
  ].join("\n");
  if (!/<\/head>/i.test(html)) throw new Error("Production HTML missing head");
  html = html.replace(/<\/head>/i, head + "\n<style>.js #seo-fallback{display:none}</style><script>document.documentElement.classList.add(\"js\")</script>\n</head>");
  // A useful initial document even before React loads: the same local text the app displays.
  const e = escapeHtml;
  const locality = e(area.name) + (area.postcode ? " · NSW " + e(area.postcode) : "");
  const initial = '<main style="font-family:Arial,sans-serif;color:#1D1D1F;background:#F5F5F7;padding:28px;min-height:100vh"><div style="max-width:900px;margin:auto"><a href="/"><img src="/logo.png" alt="SplitsPro" width="150"></a><p>' + locality + '</p><h1>Air Conditioning ' + e(area.name) + '<br>Lifetime Installation Guarantee</h1><p>' + e(area.intro) + '</p><p><a href="tel:0414698435">Call 0414 698 435 for a free quote</a></p><h2>Planning air conditioning installation in ' + e(area.name) + '</h2><p>' + e(area.advice) + '</p><p>We assess your room size, insulation, sun exposure, equipment access and installation requirements before confirming your written quote. Our installation workmanship is backed by our lifetime installation guarantee.</p><h2>Air conditioning services in ' + e(area.name) + '</h2><ul><li><a href="/split-system-installation-sydney/">Split system installation prices</a></li><li><a href="/ducted/">Ducted air conditioning</a></li><li><a href="/cleaning/">Air conditioner cleaning</a></li><li><a href="/repairs/">Air conditioning repairs</a></li><li><a href="/aircon-installation-guide/">Air conditioner sizing guide</a></li><li><a href="/installation-guarantee/">Lifetime installation guarantee</a></li><li><a href="/service-areas/">Browse all Western Sydney service areas</a></li></ul><p>SplitsPro is based in Bass Hill and travels to ' + e(area.name) + ' for installations, cleaning and repairs.</p></div></main>';
  const root = /<div\s+id\s*=\s*(?:"root"|'root'|root)\s*>\s*<\/div>/i;
  if (!root.test(html)) throw new Error("Production app mount point missing");
  html = html.replace(root, '<div id="seo-fallback">' + initial + '</div><div id="root"></div>');
  const dir = path.join(build, "air-conditioning", area.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
}

console.log("Generated " + routes.size + " Western Sydney air conditioning pages.");
