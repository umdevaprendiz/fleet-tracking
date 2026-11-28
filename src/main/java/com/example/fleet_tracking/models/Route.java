package com.example.fleet_tracking.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.locationtech.jts.geom.LineString;


@Entity
@Table(name = "route")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class Route {

    @Id
    @Column(name = "id", length = 40)
    private String id;

    @Column(name = "name", length = 80, nullable = false)
    private String name;

    @Column(name = "geom", nullable = false, columnDefinition = "geometry(LineString,4326)")
    private LineString geom;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "speed_limit_kmh", nullable = false)
    private int speedLimitKmh;

    @Column(name = "loop", nullable = false)
    private boolean loop;
}
