// Doplní plnou adresu webu do meta tagů pro sdílení a vyhledávače.
// Použití: node nastav-domenu.mjs https://gastro.example.cz   (jde spustit opakovaně)
import { readFileSync, writeFileSync } from "node:fs";

let base;
try {
  const url = new URL(process.argv[2]);
  if (url.protocol !== "https:") throw new Error();
  base = url.origin + url.pathname.replace(/\/*$/, "/");
} catch {
  console.error("Zadejte adresu webu včetně https://, např. node nastav-domenu.mjs https://gastro.example.cz");
  process.exit(1);
}

const file = new URL("index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const block = /(<!-- domena:.*?-->\n)[\s\S]*?(<!-- \/domena -->)/;
if (!block.test(html)) {
  console.error("V index.html chybí značky <!-- domena --> a <!-- /domena -->.");
  process.exit(1);
}
writeFileSync(file, html.replace(block, (_, start, end) => `${start}<link rel="canonical" href="${base}">
<meta property="og:url" content="${base}">
<meta property="og:image" content="${base}assets/og.jpg">
${end}`));
console.log("Hotovo, adresa webu je " + base);
