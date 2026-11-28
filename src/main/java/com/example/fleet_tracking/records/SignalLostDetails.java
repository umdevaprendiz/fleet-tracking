package com.example.fleet_tracking.records;

import java.time.Instant;

public record SignalLostDetails(
        Instant lastSeenAt,
        double lastSpeedKmh,
        double lat,
        double lon
) implements AlertDetails {
}
