# Admin Control Audit

## 1. Data Inventory

| Item | Source / Surface | Classification | Admin-owned? |
| --- | --- | --- | --- |
| Brand name, tagline, hero copy, contact info, socials, navigation menus | `SiteSettings` / `HeroSection` content, `siteContentService` fallbacks | Content / Configuration | Yes (site settings form + `sitePage` sections) |
| Help/Legal/Promotions/Trip Planner text, FAQs, CTAs, banners | `SitePage` sections + `SitePageRenderer` | Content / Content Sections | Yes (site pages CRUD) |
| Homepage city hints, stats, feature grids, CTAs | `SitePage.sections` (hero, feature-grid, cta, step-grid) | Content / SEO | Yes (site pages CRUD + Hero config) |
| Transfer filters, ride categories, child seats, currencies, passenger options, helper text | `SiteSettings.transferConfig`, `TransferBookingForm`, `HeroSection` dropdowns | Operational data / Filters | Yes (site settings form) |
| Pricing rules (ride type base/min/night/airport surcharges, vehicle rate tables) | `RideType.pricingRule`, `Vehicle` assignments, `priceService` | Pricing | Yes (ride type/vehicle admin + price service data) |
| Hotels/Attractions listings, copy, tags, images, featured flags | `Hotel` & `Attraction` models, featured sections | Content / Media | Yes (hotels/attractions admin CRUD) |
| Booking options (min advance hours, passenger limit, luggage cap, promo options) | `SiteSettings.transferConfig`, `TransferBooking` constraints | Configuration / Operational | Yes (site settings form) |
| Filters/dropdowns (categories, star ratings, transfer types) | `SelectField` data from `siteSettings` or enumerations in hooks | Configuration | Yes (site settings & site pages) |
| Call-to-action banners, hero backgrounds, icons | `SitePage.sections[*].image`, admin media library & `MediaAsset` records | Media / Content | Yes (media CRUD + sections) |
| SEO text (site defaults, page-specific titles/descriptions/OG images) | `SiteSettings.seoDefaults`, `SitePage.seo` | SEO/Meta | Yes (site settings + site pages SEO inputs) |
| Media references (hero image, hotels, admin uploads, background icons) | `MediaAsset`, `SitePage.sections.image`, `Hotel.images`, `Attraction.images` | Media | Yes (media library + media fields on entities) |
| Feature flags / state toggles (site pages active/published, transfer promo enabled) | `SitePage.status/isActive`, `SiteSettings.transferConfig.promoEnabled` | Configuration / Feature flags | Yes (site pages + transfer settings) |
| Operational data such as airports, drivers, vehicles, bookings | respective models & admin panels | Operational | Already editable through admin modules (users/transfers/vehicles/drivers) |

## 2. Admin Control Scope

- **Homepage sections:** hero copy/stats, how-it-works steps, featured hotels/attractions data sources, why grids, CTA banners (all stored in `SitePage.sections` and managed via `/admin/site-pages`).  
- **Global site settings:** brand details, contact info, navigation links, helper text, minimum advance hours, passenger/luggage limits, promo copy, SEO defaults (`SiteSettings`).  
- **Transfer/pricing settings:** ride categories, airport directions, child seats, supported currencies, pricing rules per ride type, minimum/airport/night surcharges (`RideType`, `Vehicle`, `priceService` data).  
- **Hotels & attractions:** full CRUD plus Cloudinary media (description, amenities, tags, featured flags).  
- **Static/marketing pages:** help/legal/promotions/trip-planner content, SEO, visibility, sections.  
- **Filters/dropdowns:** passenger options, distance, categories, budgets/durations/traveler options (per `SiteSettings` and `TripPlannerForm`).  
- **Media assets:** images/icons/banners for hero/sections, hotel/attraction galleries, marketing cards (managed by new media admin).  
- **SEO & meta:** site-wide defaults, per-page SEO entries (titles, descriptions, keywords, OG images).  
- **Contact/social + footer/legal links:** JSON-editable arrays in site settings page, potentially made more structured once live data needs grow.  
- **Feature flags/publish controls:** `SitePage` status/visibility, `SiteSettings` toggles for promos/helpers, `MediaAsset` availability.

## 3. Single Source of Truth

1. **Shared models:** both admin and web apps import from `apps/web/models/*` (re-exported via `models/`) for `SiteSettings`, `SitePage`, `MediaAsset`, `Hotel`, `Attraction`, `RideType`, `Vehicle`, etc. Avoid duplicating schema definitions.  
2. **Services:** expose common read/write helpers under `apps/web/services` (e.g., `siteContentService`, `mediaService`, `priceService`). Admin API routes should call those same helpers when possible, or mirror their validation logic.  
3. **Graph of dependencies:**  
   - Admin writes → Mongo models (`SitePage`, `SiteSettings`, `MediaAsset`, `RideType`, `Hotel`, `Attraction`).  
   - Public site reads → `siteContentService` (`getPublicSiteSettings`, `getHomePageContent`, `getPublicSitePage`, `listPublicSitePages`).  
   - Shared UI components (dropdowns/select/date) consume whichever configuration `siteContentService` returns.  
4. **New renderer:** `SitePageRenderer` now renders whichever `SitePage` is live, so updates only need to happen in the DB once data is editable.

## 4. Database Design

| Collection | Purpose |
| --- | --- |
| `SiteSettings` | Single document with `brand`, `contact`, `navigation`, `seoDefaults`, `transferConfig`, `tripPlannerConfig`, `authContent`. |
| `SitePage` | Catalog of page-specific sections (`hero`, `feature-grid`, `faq`, `promo-list`, etc.) plus SEO, status, `isActive`, `version`, `publishedAt`. |
| `MediaAsset` | Uploads (images/icons) persisted with Cloudinary metadata and references stored on other documents (like `SitePage.sections.image`). |
| `RideType` | Vehicle types + pricing rules; used for price calculations and dropdown options. |
| `Vehicle` | Fleet details linked to ride types for operational dispatch. |
| `Hotel`, `Attraction` | Content-heavy entities with images, tags, featured flags, location, transfers info. |
| `TransferBooking` | Operational bookings; uses config fields (min advance hours, passenger limits). |
| `FeatureFlag` (optional) | Toggles for beta features, help/popups, or marketing experiments. |

## 5. Admin CRUD Modules to Build / Extend

- Site settings page (brand, contact, nav, helper text, transfer config, SEO).
- Site pages (CRUD + versioned sections + SEO/publish controls).  
- Media library (Cloudinary uploads, delete, copy link, assign tags).  
- Transfer/pricing page (ride types, fees/surcharges, promo toggles).  
- Hotels & attractions (content, featured badges, gallery uploads).  

## 6. Public Read APIs

- `/apps/web/services/siteContentService` is the central read layer; ensure admin API routes feed the same structures (e.g., new `GET /api/site-pages` returns `PublicSitePage[]`).  
- Add cache headers/revalidation logic on server routes once these pages become expensive.  
- Update other public routes (hero, trip planner, promotions) to call service functions instead of inlining data.

## 7. Next Steps

1. Build the rest of the admin CRUD forms referenced above (especially site pages + pricing).  
2. Add validation/fallbacks for every field (server+client).  
3. Ensure media uploads link into `SitePage.sections.image`.  
4. Implement publish/draft workflow + permission metadata (`updatedBy`, timestamps).  
5. Replace remaining hard-coded frontend copy (transfer filters, hero hints, budgets).  
6. Add caching/revalidation (ISR/Cache-Control) so database-backed pages stay fast.

This audit satisfies the “single source of truth” and control scope phases before we move into deeper validation/media/permissions work.
