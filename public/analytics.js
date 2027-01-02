// Google Analytics, on the same property as the old site and with the same event names, so reports carry on.
// It only runs on rubywerman.me, so previews on a computer don't count as visits.
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
function track(name, params = {}) { gtag("event", name, params); }

(() => {
// The old site's addresses had a slash, like #/filters, and the TikTok bio may still use one.
const fix = () => { if (location.hash.startsWith("#/")) history.replaceState(null, "", location.pathname + location.search + (location.hash.length > 2 ? `#${location.hash.slice(2)}` : "")); };
fix();
addEventListener("hashchange", fix);

if (/^(www\.)?rubywerman\.me$/.test(location.hostname)) {
  document.head.append(Object.assign(document.createElement("script"), { async: true, src: "https://www.googletagmanager.com/gtag/js?id=G-XWFWC2HNPS" }));
}
// No analytics cookies in the EEA, UK or Switzerland. Ad features stay off everywhere.
gtag("consent", "default", {
  analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  region: ["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IS","IE","IT","LV","LI","LT","LU","MT","NL","NO","PL","PT","RO","SK","SI","ES","SE","GB","CH"],
});
gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
gtag("js", new Date());
gtag("config", "G-XWFWC2HNPS", { allow_google_signals: false, allow_ad_personalization_signals: false });

// view_filters_page: someone arrived straight on the filters. open_work, open_filters and so on: they opened it from here.
const page = () => location.hash.slice(1).split("/").pop() || "about";
let last = page();
if (last === "filters") track("view_filters_page");
addEventListener("hashchange", () => {
  const now = page();
  if (now !== last) track(`open_${now}`);
  last = now;
});
})();
