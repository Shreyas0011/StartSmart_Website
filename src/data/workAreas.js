import { services } from './services';

// The two halves of "Our work": marketing and tech, each with its own page
const pick = (ids) => ids.map((id) => services.find((s) => s.id === id)).filter(Boolean);

export const marketingServices = pick(['offer-social-media', 'offer-gtm', 'offer-sales', 'offer-coaching']);
export const techServices = pick(['offer-web-dev', 'offer-automation']);

export const MARKETING_HREF = '#/marketing';
export const TECH_HREF = '#/tech';
