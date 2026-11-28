package com.example.fleet_tracking.records;

import com.example.fleet_tracking.Enums.GeofenceType;

import java.util.UUID;

public record GeofenceDetails(
        UUID geofenceId,
        String geofenceName,
        GeofenceType geofenceType,
        double lat,
        double lon
) implements AlertDetails {
}
