import type { PPPath } from "./types/PathPlanner";
import type {
    BLElement,
    BLRangedConstraint,
    BLConstraints,
    BLPath
} from "./types/BLine";
import {
    DEFAULT_HANDOFF_RADIUS,
    deg2rad, 
    toOrdinal,
} from "./utils";

export function convert(pp: PPPath): BLPath {
    const {
        waypoints,
        rotationTargets,
        constraintZones,
        globalConstraints,
        goalEndState,
        useDefaultConstraints
    } = pp;
    const n = waypoints.length;

    if (n === 0) {
        return { path_elements: [] };
    }

    if (pp.reversed) {
        console.warn("Warning: reversed paths are not supported in BLine - the reversed flag will be ignored.");
    }

    // Categorise rotation targets
    const atAnchor = new Map<number, number>(); // 0-based index -> degrees
    const between: Array<{
        afterIdx: number;
        tRatio: number;
        degrees: number
    }> = [];

    for (const rt of rotationTargets) {
        const idx = Math.floor(rt.waypointRelativePos);
        const frac = rt.waypointRelativePos - idx;

        if (frac < 1e-9) {
            // Exactly at anchor idx - skip first (handled by robot pose) and last (goalEndState)
            if (idx > 0 && idx < n - 1) {
                atAnchor.set(idx, rt.rotationDegrees);
            }
        } else {
            if (idx < n - 1) {
                between.push({
                    afterIdx: idx,
                    tRatio: frac, degrees:
                        rt.rotationDegrees
                });
            }
        }
    }

    between.sort((a, b) => a.afterIdx - b.afterIdx || a.tRatio - b.tRatio);

    // Build path elements
    const elements: BLElement[] = [];

    for (let i = 0; i < n; i++) {
        const { x, y } = waypoints[i]!.anchor;
        const isLast = i === n - 1;

        if (isLast) {
            elements.push({
                type: "waypoint",
                translation_target: {
                    x_meters: x,
                    y_meters: y,
                    intermediate_handoff_radius_meters: DEFAULT_HANDOFF_RADIUS
                },
                rotation_target: { 
                    rotation_radians: deg2rad(goalEndState.rotation),
                    profiled_rotation: true 
                },
            });
        } else if (atAnchor.has(i)) {
            elements.push({
                type: "waypoint",
                translation_target: { 
                    x_meters: x,
                    y_meters: y,
                    intermediate_handoff_radius_meters: DEFAULT_HANDOFF_RADIUS
                },
                rotation_target: { 
                    rotation_radians: deg2rad(atAnchor.get(i)!),
                    profiled_rotation: true
                },
            });
        } else {
            elements.push({ 
                type: "translation",
                x_meters: x,
                y_meters: y, 
                intermediate_handoff_radius_meters: DEFAULT_HANDOFF_RADIUS
            });
        }

        if (!isLast) {
            for (const rot of between.filter(r => r.afterIdx === i)) {
                elements.push({
                    type: "rotation", 
                    rotation_radians: deg2rad(rot.degrees),
                    t_ratio: rot.tRatio,
                    profiled_rotation: true
                });
            }
        }
    }

    // Build constraints
    const vel: BLRangedConstraint[] = [];
    const accel: BLRangedConstraint[] = [];
    const angVel: BLRangedConstraint[] = [];
    const angAccel: BLRangedConstraint[] = [];

    // Whole-path global constraints when the path overrides defaults
    if (!useDefaultConstraints && !globalConstraints.unlimited) {
        const whole = { start_ordinal: 1, end_ordinal: n };

        vel.push({ 
            value: globalConstraints.maxVelocity,
            ...whole
        });

        accel.push({ 
            value: globalConstraints.maxAcceleration,
            ...whole
        });

        angVel.push({ 
            value: globalConstraints.maxAngularVelocity,
            ...whole
        });

        angAccel.push({ 
            value: globalConstraints.maxAngularAcceleration,
            ...whole
        });
    }

    // Constraint zones
    for (const zone of constraintZones) {
        if (zone.constraints.unlimited) {
            continue;
        }

        const startOrdinal = toOrdinal(zone.minWaypointRelativePos, n);
        const endOrdinal = toOrdinal(zone.maxWaypointRelativePos, n);
    
        vel.push({ 
            value: zone.constraints.maxVelocity,
            start_ordinal: startOrdinal,
            end_ordinal: endOrdinal
        });

        accel.push({ 
            value: zone.constraints.maxAcceleration,
            start_ordinal: startOrdinal,
            end_ordinal: endOrdinal
        });

        angVel.push({ 
            value: zone.constraints.maxAngularVelocity,
            start_ordinal: startOrdinal,
            end_ordinal: endOrdinal
        });

        angAccel.push({ 
            value: zone.constraints.maxAngularAcceleration,
            start_ordinal: startOrdinal,
            end_ordinal: endOrdinal
        });
    }

    const constraints: BLConstraints = {};

    if (vel.length) {
        constraints.max_velocity_meters_per_sec = vel;
    }

    if (accel.length) {
        constraints.max_acceleration_meters_per_sec2 = accel;
    }

    if (angVel.length) {
        constraints.max_velocity_deg_per_sec = angVel;
    }

    if (angAccel.length) {
        constraints.max_acceleration_deg_per_sec2 = angAccel;
    }

    const result: BLPath = { path_elements: elements };

    if (Object.keys(constraints).length > 0) {
        result.constraints = constraints;
    }

    return result;
}
