package com.example.fleet_tracking.models;

import com.example.fleet_tracking.Enums.TruckType;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;

@Entity
@Table(name = "vehicle")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Vehicle {

    /** Mesmo formato do vehicleId da telemetria, ex.: V-001. */
    @Id
    @Column(name = "id", length = 16)
    private String id;

    @Column(name = "plate", length = 10, unique = true)
    private String plate;

    @Column(name = "model", length = 60)
    private String model;

    /** Nulo significa usar o limite padrão global. */
    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "speed_limit_kmh")
    private Integer speedLimitKmh;

    @Column(name = "active", nullable = false)
    private boolean active;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "truckType", length = 24, nullable = false)
    private TruckType truck_type;

    public Vehicle(String id, String plate, String model, Integer speedLimitKmh, TruckType truck_type) {
        this.id = id;
        this.plate = plate;
        this.model = model;
        this.speedLimitKmh = speedLimitKmh;
        this.active = true;
        this.truck_type = truck_type;
    }

    public void activate() {
        this.active = true;
    }

    public void deactivate() {
        this.active = false;
    }
}
