/* Nastavení stránky. Před spuštěním vyplňte obě hodnoty. */
window.MADAMI_CONFIG = {
  // Adresa, která přijme poptávku (POST, JSON). Např. webhook CRM, Make nebo vlastní skript.
  // Pokud běží na jiné doméně než stránka, musí povolit CORS včetně hlavičky Content-Type.
  endpoint: "",
  // ID kontejneru Google Tag Manageru, např. "GTM-XXXXXXX".
  gtmId: ""
};

(function (c) {
  window.dataLayer = window.dataLayer || [];
  if (!c.gtmId) return;
  function gtag() { window.dataLayer.push(arguments); }
  // Dokud návštěvník neudělí souhlas v cookie liště, reklamní ani analytické cookies se neukládají.
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", wait_for_update: 500 });
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(c.gtmId);
  document.head.appendChild(s);
})(window.MADAMI_CONFIG);
