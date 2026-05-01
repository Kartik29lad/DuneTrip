export type TransferStatus =
  | 'scheduled'
  | 'driver_assigned'
  | 'driver_arriving'
  | 'in_progress'
  | 'completed'
  | 'cancelled'

/**
 * Phase 1 Fleet Rules (Source of Truth)
 *
 * 1) Vehicle assignment:
 *    - A driver is "vehicle assigned" iff `driver.vehicleId` is set.
 *    - We treat `driver.vehicleId` as the source of truth (avoid dual-writing driver<->vehicle unless required).
 *
 * 2) Job assignment (live work):
 *    - A driver is "on job" if they have at least one transfer in an active status.
 *    - Active statuses are listed below.
 *
 * 3) Transfer assignment behavior:
 *    - When admin assigns `transfer.driverId`, transfer should move to `driver_assigned`.
 *    - Optionally: if `transfer.vehicleId` is empty and driver has `vehicleId`, auto-fill `transfer.vehicleId`.
 *      (We will implement this in Phase 2 so all endpoints behave consistently.)
 */

export const ACTIVE_TRANSFER_STATUSES: TransferStatus[] = [
  'driver_assigned',
  'driver_arriving',
  'in_progress',
]

export type DriverAssignmentLabel =
  | 'no_vehicle'
  | 'vehicle_assigned'
  | 'on_job'

export function getDriverAssignmentLabel(input: {
  hasVehicle: boolean
  activeJobCount?: number
}): DriverAssignmentLabel {
  const activeJobCount = input.activeJobCount ?? 0
  if (activeJobCount > 0) return 'on_job'
  if (input.hasVehicle) return 'vehicle_assigned'
  return 'no_vehicle'
}

export function formatDriverAssignmentLabel(label: DriverAssignmentLabel) {
  switch (label) {
    case 'on_job':
      return 'On Job'
    case 'vehicle_assigned':
      return 'Vehicle Assigned'
    case 'no_vehicle':
    default:
      return 'No Vehicle'
  }
}

export function getDriverPresenceLabel(input: {
  activeJobCount?: number
  hasVehicle: boolean
}) {
  const activeJobCount = input.activeJobCount ?? 0
  if (activeJobCount > 0) return 'Assigned to Trip'
  if (input.hasVehicle) return 'Vehicle Assigned'
  return 'No Vehicle'
}
