package com.example.fleet_tracking.models;

import com.example.fleet_tracking.Enums.AlertOn;
import com.example.fleet_tracking.Enums.GeofenceType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;
import org.locationtech.jts.geom.Polygon;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "geofence")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Geofence {

    @Id
    @Column(name = "id")
    private UUID id;

    @Column(name = "name", length = 80, nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", length = 24, nullable = false)
    private GeofenceType type;

    /** Coordenadas em WGS84: quem cria o polígono deve usar SRID 4326. */
    @Column(name = "geom", nullable = false, columnDefinition = "geometry(Polygon,4326)")
    private Polygon geom;

    /** Nulo significa que a cerca não impõe limite próprio. */
    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "speed_limit_kmh")
    private Integer speedLimitKmh;

    @Enumerated(EnumType.STRING)
    @Column(name = "alert_on", length = 8, nullable = false)
    private AlertOn alertOn;

    @Column(name = "active", nullable = false)
    private boolean active;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    // Long (e não long): com o id gerado na aplicação, é o valor nulo que diz ao
    // Spring Data que a entidade é nova e deve ser inserida com persist().
    @Version
    @Column(name = "version", nullable = false)
    private Long version;

    private Geofence(String name, GeofenceType type, Polygon geom, Integer speedLimitKmh, AlertOn alertOn) {
        this.id = UUID.randomUUID();
        this.name = name;
        this.type = type;
        this.geom = geom;
        this.speedLimitKmh = speedLimitKmh;
        this.alertOn = alertOn;
        this.active = true;
    }

    public static Geofence create(String name, GeofenceType type, Polygon geom,
                                  Integer speedLimitKmh, AlertOn alertOn) {
        return new Geofence(name, type, geom, speedLimitKmh, alertOn);
    }

    public void update(String name, GeofenceType type, Polygon geom,
                       Integer speedLimitKmh, AlertOn alertOn) {
        this.name = name;
        this.type = type;
        this.geom = geom;
        this.speedLimitKmh = speedLimitKmh;
        this.alertOn = alertOn;
    }

    public void deactivate() {
        this.active = false;
    }
}
