/**
 * Admin operations stubs for future implementation.
 * - bulkSetAvailability: toggle availability for drivers/vehicles.
 * - recordAuditLog: write audit entries for sensitive changes.
 *
 * Replace console.log with real persistence (Mongo collection) when wiring up.
 */

export type AdminEntity = 'driver' | 'vehicle' | 'transfer' | 'user'

export async function bulkSetAvailability(
  entity: 'driver' | 'vehicle',
  ids: string[],
  available: boolean,
  actorId?: string
): Promise<{ updated: number }> {
  // TODO: implement real DB updates; this is a stub for wiring UI later.
  console.log('[adminOps] bulkSetAvailability', { entity, ids, available, actorId })
  return { updated: ids.length }
}

export async function recordAuditLog(
  entity: AdminEntity,
  entityId: string,
  action: string,
  actorId?: string,
  details?: Record<string, any>
): Promise<void> {
  // TODO: persist to an AuditLog collection.
  console.log('[adminOps] audit', { entity, entityId, action, actorId, details, ts: new Date().toISOString() })
}
