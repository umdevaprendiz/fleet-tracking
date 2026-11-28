package com.example.fleet_tracking.exceptions;

import com.example.fleet_tracking.Enums.AlertStatus;
import lombok.Getter;

/** Operação não permitida no status atual do alerta (a API deve responder 409). */
@Getter
public class InvalidTransitionException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    private final AlertStatus currentStatus;

    public InvalidTransitionException(AlertStatus currentStatus, String message) {
        super(message);
        this.currentStatus = currentStatus;
    }
}
