package com.example.fleet_tracking.records;

public record OverspeedDetails(
        int limitKmh,
        double maxSpeedKmh,
        long durationSec,
        double lat,
        double lon
) implements AlertDetails {
}
