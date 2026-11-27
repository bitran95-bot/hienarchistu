import site from '../../site.config.json';

export const SITE_URL = site.url;
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const pageUrl = (path: string) => new URL(path, SITE_URL).toString();

/**
 * Paid checkout stays off until server-side pricing and private download links are in place.
 * Free products keep their direct download.
 */
export const PAID_CHECKOUT_ENABLED = false;
