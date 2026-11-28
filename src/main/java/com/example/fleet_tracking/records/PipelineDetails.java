package com.example.fleet_tracking.records;

public record PipelineDetails(
        long consumerLag,
        int affectedVehicles
) implements AlertDetails {
}
