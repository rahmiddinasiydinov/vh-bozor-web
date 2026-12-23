// Public settings; see .env.example.

/** The vh-bozor-back Worker (its /api routes). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8787').replace(/\/$/, '');
export const CHANNEL_URL = process.env.NEXT_PUBLIC_CHANNEL_URL ?? 'https://t.me/vodiy_hayvon_bozor';
/** Bot username without "@": used by the Telegram Login Widget and "open the bot" links. */
/** The production bot; .env.local points it at a test bot for local work. */
export const BOT_USERNAME = process.env.NEXT_PUBLIC_BOT_USERNAME || 'vhb_elon_bot';
/** Without a bot username the channel is the next best place (its posts link the bot). */
export const BOT_URL = BOT_USERNAME ? `https://t.me/${BOT_USERNAME}` : CHANNEL_URL;
export const INSTAGRAM_URL = 'https://instagram.com/vodiy_hayvon_bozor';
/** The team's Telegram account, for partnership and advertising. */
export const ADMIN_URL = 'https://t.me/compute_admin';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
/** Local only: shows a "log in by user id" form, matching WEB_DEV_LOGIN=true on the backend. */
export const DEV_LOGIN = process.env.NEXT_PUBLIC_DEV_LOGIN === 'true';

export const mediaUrl = (id: number) => `${API_URL}/api/media/${id}`;
