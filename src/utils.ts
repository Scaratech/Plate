export const DEFAULT_HANDOFF_RADIUS = 0.25;

export function deg2rad(degrees: number): number {
    return (degrees * Math.PI) / 180;
}

/**
 * Maps a PP waypointRelativePos to a BL anchor ordinal (1-based).
 * PP position p is between waypoint index floor(p) and ceil(p) (0-based).
 * BL ordinal = waypoint index + 1.
 */
export function toOrdinal(waypointRelativePos: number, numWaypoints: number): number {
    return Math.max(1, Math.min(numWaypoints, Math.round(waypointRelativePos) + 1));
}
