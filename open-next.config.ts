// Cloudflare adapter settings (https://opennext.js.org/cloudflare).
// No R2 incremental cache: pages cache listings for a minute in memory, and the backend sets
// its own Cache-Control. Add r2IncrementalCache here if the site ever needs a shared cache.
import { defineCloudflareConfig } from '@opennextjs/cloudflare';

export default defineCloudflareConfig({});
