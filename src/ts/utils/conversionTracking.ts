import { identifyBlogGuideReferral } from './blogGuideTracking';

export type ConversionLink = {
  eventName: 'booking_engine_open' | 'whatsapp_link_open' | 'events_platform_open';
  productArea: 'alojamiento' | 'tour' | 'salon' | 'general';
  destinationHost: string;
};

export function classifyConversionLink(href: string, pagePath: string): ConversionLink | null {
  let url: URL;
  try {
    url = new URL(href, 'https://termopilas.co');
  } catch {
    return null;
  }

  const productArea = pagePath.includes('alojamiento') ? 'alojamiento'
    : pagePath.includes('tour') ? 'tour'
    : pagePath.includes('salon') ? 'salon'
    : 'general';

  if (url.hostname === 'engine.lobbypms.com') {
    return { eventName: 'booking_engine_open', productArea, destinationHost: url.hostname };
  }
  if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com'
      || (url.hostname === 'termopilas.co' && url.pathname === '/whatsapp.html')) {
    return { eventName: 'whatsapp_link_open', productArea, destinationHost: url.hostname };
  }
  if (url.hostname === 'eventos.termopilas.co') {
    return { eventName: 'events_platform_open', productArea, destinationHost: url.hostname };
  }
  return null;
}

export function initConversionTracking(): void {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest('a[href]');
    if (!link) return;

    const result = classifyConversionLink(link.getAttribute('href') || '', window.location.pathname);
    const analytics = (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (!result || typeof analytics !== 'function') return;

    const referral = identifyBlogGuideReferral(window.location.search, window.location.pathname);
    analytics('event', result.eventName, {
      product_area: result.productArea,
      destination_host: result.destinationHost,
      page_path: window.location.pathname,
      article_slug: referral?.articleSlug,
      room_name: link.closest('.room-card')?.querySelector('.room-title')?.textContent?.trim() || undefined,
    });
  });
}
