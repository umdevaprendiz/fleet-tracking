package com.example.fleet_tracking.records;

import java.time.Instant;

public record StopDetails(
        Instant stoppedSince,
        long durationSec,
        double lat,
        double lon
) implements AlertDetails {
}
