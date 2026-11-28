package com.example.fleet_tracking.Enums;

public enum AlertStatus {
    OPEN,
    ACKNOWLEDGED,
    RESOLVED;


    public boolean canTransitionTo(AlertStatus target) { //here, is a transition to resolution cases. a case can here open, acknowledged and resolved.
        return switch (this) {
            case OPEN -> target == ACKNOWLEDGED || target == RESOLVED;
            case ACKNOWLEDGED -> target == RESOLVED;
            case RESOLVED -> false;
        };
    }
}
