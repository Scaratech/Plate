interface BLTranslation {
    type: "translation";
    x_meters: number;
    y_meters: number;
    intermediate_handoff_radius_meters: number;
}

interface BLRotation {
    type: "rotation";
    rotation_radians: number;
    t_ratio: number;
    profiled_rotation: boolean;
}

interface BLWaypoint {
    type: "waypoint";
    translation_target: {
        x_meters: number;
        y_meters: number;
        intermediate_handoff_radius_meters: number;
    };
    rotation_target: {
        rotation_radians: number;
        profiled_rotation: boolean;
    };
}

export type BLElement = BLTranslation | BLRotation | BLWaypoint;

export interface BLRangedConstraint {
    value: number;
    start_ordinal: number;
    end_ordinal: number;
}

export interface BLConstraints {
    max_velocity_meters_per_sec?: BLRangedConstraint[];
    max_acceleration_meters_per_sec2?: BLRangedConstraint[];
    max_velocity_deg_per_sec?: BLRangedConstraint[];
    max_acceleration_deg_per_sec2?: BLRangedConstraint[];
}

export interface BLPath {
    path_elements: BLElement[];
    constraints?: BLConstraints;
}