
interface PPVector2 {
    x: number;
    y: number;
}

interface PPWaypoint {
    anchor: PPVector2;
    prevControl: PPVector2 | null;
    nextControl: PPVector2 | null;
    isLocked: boolean;
    linkedName: string | null;
}

interface PPRotationTarget {
    waypointRelativePos: number;
    rotationDegrees: number;
}

interface PPConstraintZone {
    name?: string;
    minWaypointRelativePos: number;
    maxWaypointRelativePos: number;
    constraints: {
        maxVelocity: number;
        maxAcceleration: number;
        maxAngularVelocity: number;
        maxAngularAcceleration: number;
        unlimited?: boolean;
    };
}

export interface PPPath {
    version: string;
    waypoints: PPWaypoint[];
    rotationTargets: PPRotationTarget[];
    constraintZones: PPConstraintZone[];
    globalConstraints: {
        maxVelocity: number;
        maxAcceleration: number;
        maxAngularVelocity: number;
        maxAngularAcceleration: number;
        unlimited?: boolean;
    };
    goalEndState: {
        velocity: number;
        rotation: number; // degrees
    };
    idealStartingState: {
        velocity: number;
        rotation: number; // degrees
    };
    useDefaultConstraints: boolean;
    reversed: boolean;
}
