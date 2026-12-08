import { AUTHORED_ACTIVITY_IDS } from './curriculum/days'

/*
 * Light-weight list of authored content IDs, so routes such as the dashboard can
 * show availability without loading every lesson. Tests check it matches the registry.
 */
const authored = new Set<string>(AUTHORED_ACTIVITY_IDS)

export function isAuthored(activityId: string): boolean {
  return authored.has(activityId)
}

export const authoredActivityIds: ReadonlySet<string> = authored
