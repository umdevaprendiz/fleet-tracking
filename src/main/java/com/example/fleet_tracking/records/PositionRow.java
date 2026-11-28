package com.example.fleet_tracking.records;

import java.time.Instant;
import java.util.UUID;

/**
 * Linha da tabela position_history. Não é entidade JPA: é gravada em lote via JDBC.
 */
public record PositionRow(
        UUID eventId,
        String vehicleId,
        Instant ts,
        double lat,
        double lon,
        double speedKmh,
        int heading,
        double distanceM
) {
}
