package com.example.fleet_tracking.models;

import com.example.fleet_tracking.Enums.AlertResolution;
import com.example.fleet_tracking.Enums.AlertSeverity;
import com.example.fleet_tracking.Enums.AlertStatus;
import com.example.fleet_tracking.Enums.AlertType;
import com.example.fleet_tracking.exceptions.InvalidTransitionException;
import com.example.fleet_tracking.records.AlertDetails;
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
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.UUID;

/** Ciclo de vida da F13: OPEN → ACKNOWLEDGED → RESOLVED (ou OPEN → RESOLVED). */
@Entity
@Table(name = "alert")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Alert {

    @Id
    @Column(name = "id")
    private UUID id;

    @Column(name = "vehicle_id", length = 16, nullable = false, updatable = false)
    private String vehicleId;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", length = 32, nullable = false, updatable = false)
    private AlertType type;

    @Enumerated(EnumType.STRING)
    @Column(name = "severity", length = 16, nullable = false)
    private AlertSeverity severity;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 16, nullable = false)
    private AlertStatus status;

    /** vehicleId:tipo[:geofenceId]. O índice único parcial fica na migração. */
    @Column(name = "dedup_key", length = 120, nullable = false, updatable = false)
    private String dedupKey;

    @Column(name = "opened_at", nullable = false, updatable = false)
    private Instant openedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "acknowledged_at")
    private Instant acknowledgedAt;

    @Column(name = "acknowledged_by", length = 60)
    private String acknowledgedBy;

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "resolution", length = 16)
    private AlertResolution resolution;

    @Column(name = "comment", length = 500)
    private String comment;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "details")
    private AlertDetails details;

    // Long (e não long): com o id gerado na aplicação, é o valor nulo que diz ao
    // Spring Data que a entidade é nova e deve ser inserida com persist().
    @Version
    @Column(name = "version", nullable = false)
    private Long version;

    private Alert(String vehicleId, AlertType type, AlertSeverity severity, String dedupKey,
                  AlertDetails details, Instant now) {
        this.id = UUID.randomUUID();
        this.vehicleId = vehicleId;
        this.type = type;
        this.severity = severity;
        this.status = AlertStatus.OPEN;
        this.dedupKey = dedupKey;
        this.details = details;
        this.openedAt = now;
        this.updatedAt = now;
    }

    public static Alert open(String vehicleId, AlertType type, AlertSeverity severity, String dedupKey,
                             AlertDetails details, Instant now) {
        return new Alert(vehicleId, type, severity, dedupKey, details, now);
    }

    /** Mesmo episódio visto de novo: atualiza os dados sem mudar o status. */
    public void refresh(AlertDetails details, AlertSeverity severity, Instant now) {
        if (!isOpen()) {
            throw new InvalidTransitionException(status, "Alerta já resolvido não pode ser atualizado");
        }
        this.details = details;
        this.severity = severity;
        this.updatedAt = now;
    }

    public void acknowledge(String user, Instant now) {
        transitionTo(AlertStatus.ACKNOWLEDGED, now);
        this.acknowledgedBy = user;
        this.acknowledgedAt = now;
    }

    public void resolve(AlertResolution resolution, String comment, Instant now) {
        transitionTo(AlertStatus.RESOLVED, now);
        this.resolution = resolution;
        this.comment = comment;
        this.resolvedAt = now;
    }

    /** "Aberto" é todo alerta ainda não resolvido, inclusive o reconhecido. */
    public boolean isOpen() {
        return status != AlertStatus.RESOLVED;
    }

    private void transitionTo(AlertStatus target, Instant now) {
        if (!status.canTransitionTo(target)) {
            throw new InvalidTransitionException(status, "Transição inválida: " + status + " → " + target);
        }
        this.status = target;
        this.updatedAt = now;
    }
}
