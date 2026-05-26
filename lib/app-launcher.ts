export interface AppConfig {
  id?: string;
  name: string;
  webUrl: string;
  deepLink?: string;
  icon: string;
  color: string;
  category: string;
  supportsEmbed?: boolean;
}

export function smartOpen(app: AppConfig): void {
  if (typeof window === "undefined") return;

  const isDesktop = !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const isWhatsApp = app.id?.toLowerCase() === "whatsapp" || app.name.toLowerCase() === "whatsapp";
  if (isWhatsApp && isDesktop && app.deepLink) {
    const hasParams = app.webUrl.includes("phone=") || app.webUrl.includes("text=");
    if (hasParams) {
      let targetUrl = app.webUrl;
      if (targetUrl.includes("web.whatsapp.com/send")) {
        targetUrl = targetUrl.replace("web.whatsapp.com/send", "api.whatsapp.com/send");
      } else if (targetUrl.includes("web.whatsapp.com")) {
        targetUrl = targetUrl.replace("web.whatsapp.com", "api.whatsapp.com");
      }
      console.log(`[Analytics] Launching WhatsApp with parameters on Desktop via universal link: ${targetUrl}`);
      window.open(targetUrl, "_blank");
      return;
    } else {
      console.log(`[Analytics] Launching native WhatsApp on Desktop via direct deep link: ${app.deepLink}`);
      try {
        window.location.href = app.deepLink;
        console.log(`[Analytics] Deep-link launch success (redirected location.href)`);
      } catch (e) {
        console.error(`[Analytics] Deep-link launch failure:`, e);
      }
      return;
    }
  }

  if (app.deepLink) {
    console.log(`[Analytics] Attempting deep-link launch for ${app.name}: ${app.deepLink}`);
    
    // Attempt native app deep link redirection (works on both mobile and desktop platforms)
    const timer = setTimeout(() => {
      console.log(`[Analytics] Deep-link launch timeout (no blur). Falling back to Web URL: ${app.webUrl}`);
      window.open(app.webUrl, "_blank");
    }, 2500);

    const handleBlur = () => {
      console.log(`[Analytics] Window blurred. Deep-link launch assumed successful.`);
      clearTimeout(timer);
    };

    window.addEventListener("blur", handleBlur, { once: true });
    
    try {
      window.location.href = app.deepLink;
    } catch (e) {
      console.error(`[Analytics] Deep-link launch failed with exception:`, e);
      clearTimeout(timer);
      window.open(app.webUrl, "_blank");
    }
  } else {
    console.log(`[Analytics] No deep link registered for ${app.name}. Opening web URL: ${app.webUrl}`);
    window.open(app.webUrl, "_blank");
  }
}
