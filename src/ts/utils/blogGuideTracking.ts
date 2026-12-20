export type BlogGuideReferral = {
  articleSlug: 'lugares-para-comer-rivera';
  destination: 'tour' | 'alojamiento';
};

export function identifyBlogGuideReferral(search: string, pagePath: string): BlogGuideReferral | null {
  const params = new URLSearchParams(search);
  if (params.get('ref') !== 'restaurantes_rivera') return null;

  const destination = pagePath === '/tour.html' ? 'tour'
    : pagePath === '/alojamiento.html' ? 'alojamiento'
    : null;
  return destination ? { articleSlug: 'lugares-para-comer-rivera', destination } : null;
}

export function initBlogGuideTracking(): void {
  const referral = identifyBlogGuideReferral(window.location.search, window.location.pathname);
  if (!referral) return;

  let sent = false;
  const sendArrival = (): void => {
    const consent = (window as typeof window & {
      termopilasCookieConsent?: { getChoice: () => string | null };
    }).termopilasCookieConsent;
    const analytics = (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (sent || consent?.getChoice() !== 'accepted' || typeof analytics !== 'function') return;

    sent = true;
    analytics('event', 'blog_guide_arrival', {
      article_slug: referral.articleSlug,
      destination: referral.destination,
    });
  };

  window.addEventListener('termopilas:analytics-ready', sendArrival);
  sendArrival();
}
