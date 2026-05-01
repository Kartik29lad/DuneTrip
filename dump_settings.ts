import dbConnect from './apps/web/lib/db';
import SiteSettings from './apps/web/models/SiteSettings';
import fs from 'fs';

async function dump() {
  await dbConnect();
  const settings = await SiteSettings.findOne({ siteKey: 'public' });
  fs.writeFileSync('site_settings_dump.json', JSON.stringify(settings, null, 2));
  process.exit(0);
}

dump();
