export function trackObsPurchase() {
  try {
    const key = "hpk_n0te3bph3ngv6b26hfhflqwz";
    const endpoint = "https://highpay-ads.com/t/event";
    const clickId = localStorage.getItem("hpa_click_id");
    if (!clickId) return;
    const payload = JSON.stringify({ key, click_id: clickId, event: "purchase" });
    if (navigator.sendBeacon) {
      const ok = navigator.sendBeacon(endpoint, new Blob([payload], { type: "application/json" }));
      if (ok) return;
    }
    void fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // ignore tracking errors
  }
}
