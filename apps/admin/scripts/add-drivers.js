// Simple helper to add sample drivers via the admin API.
// Usage:
//   ADMIN_COOKIE="next-auth.session-token=..." node scripts/add-drivers.js
//
// Notes:
// - Copy your admin session cookie from the browser (DevTools > Application > Cookies)
//   and paste it into ADMIN_COOKIE. Include the cookie name, e.g.:
//   ADMIN_COOKIE="next-auth.session-token=xyz123;"
// - The script targets NEXT_PUBLIC_WEB_URL or defaults to http://localhost:3000.

const WEB = process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3000'
const COOKIE = process.env.ADMIN_COOKIE

if (!COOKIE) {
  console.error('Set ADMIN_COOKIE with your admin session cookie before running.')
  process.exit(1)
}

// Five sample drivers; tweak values if you like
const drivers = [
  { name: 'Amir Khan',    email: 'amir.khan+drv1@dunetrip.ae', phone: '+971500001111', licenseNumber: 'DXB-DR-5001', nationalityCode: 'AE' },
  { name: 'Sara Thomas',  email: 'sara.thomas+drv2@dunetrip.ae', phone: '+971500001112', licenseNumber: 'DXB-DR-5002', nationalityCode: 'AE' },
  { name: 'Mahmoud Ali',  email: 'mahmoud.ali+drv3@dunetrip.ae', phone: '+971500001113', licenseNumber: 'DXB-DR-5003', nationalityCode: 'AE' },
  { name: 'Nisha Patel',  email: 'nisha.patel+drv4@dunetrip.ae', phone: '+971500001114', licenseNumber: 'DXB-DR-5004', nationalityCode: 'AE' },
  { name: 'Omar Farouk',  email: 'omar.farouk+drv5@dunetrip.ae', phone: '+971500001115', licenseNumber: 'DXB-DR-5005', nationalityCode: 'AE' },
]

async function createDriver(driver) {
  const res = await fetch(`${WEB}/api/admin/drivers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: COOKIE,
    },
    body: JSON.stringify(driver),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Failed (${res.status}): ${text}`)
  }
  return res.json()
}

async function main() {
  console.log(`Target: ${WEB}`)
  for (const d of drivers) {
    try {
      await createDriver(d)
      console.log(`✓ Added driver ${d.name}`)
    } catch (err) {
      console.error(`✗ Could not add ${d.name}: ${err.message}`)
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch(err => { console.error(err); process.exit(1) })
