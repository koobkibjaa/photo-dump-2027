const ua = navigator.userAgent;

export const isLine = /\bLine\//i.test(ua);

/** เบราว์เซอร์ในแอปแชต/โซเชียล มักเปิดกล้องหรือดาวน์โหลดไฟล์ไม่ได้ */
export const isInAppBrowser =
  isLine || /Instagram|FBAN|FBAV|FB_IAB|Messenger|TikTok|musical_ly|BytedanceWebview|Twitter/i.test(ua);

/** LINE เปิดลิงก์ที่มีพารามิเตอร์นี้ในเบราว์เซอร์หลักของเครื่อง */
export function externalBrowserUrl() {
  const url = new URL(location.href);
  url.searchParams.set("openExternalBrowser", "1");
  return url.toString();
}
