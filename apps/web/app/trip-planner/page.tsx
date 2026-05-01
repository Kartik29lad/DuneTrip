import SitePageRenderer from '@/components/site/SitePageRenderer'
import TripPlannerForm from '@/components/trip-planner/TripPlannerForm'
import { getDefaultSitePage, getPublicSitePage, getPublicSiteSettings } from '@/services/siteContentService'

export default async function TripPlannerPage() {
  const [page, settings] = await Promise.all([
    (await getPublicSitePage('/trip-planner')) ?? getDefaultSitePage('/trip-planner'),
    getPublicSiteSettings(),
  ])
  if (!page) {
    throw new Error('Trip planner content is unavailable')
  }

  return (
    <SitePageRenderer
      page={page}
      childrenAfterHero={
        <TripPlannerForm
          plannerConfig={{
            interests: (settings.tripPlannerConfig?.interests ?? []).map(o => o.label ?? o.value ?? '').filter(Boolean),
            budgets: (settings.tripPlannerConfig?.budgets ?? []).map(o => o.label ?? o.value ?? '').filter(Boolean),
            durations: (settings.tripPlannerConfig?.durations ?? []).map(o => o.label ?? o.value ?? '').filter(Boolean),
            travelerOptions: (settings.tripPlannerConfig?.travelerOptions ?? []).map(o => o.label ?? o.value ?? '').filter(Boolean),
          }}
        />
      }
    />
  )
}
