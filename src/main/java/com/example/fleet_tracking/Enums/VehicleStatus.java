package com.example.fleet_tracking.Enums;

public enum VehicleStatus {
    MOVING,
    IDLE,
    STOPPED,
    OFFLINE;

    public boolean isStationary() {
        return this == IDLE || this == STOPPED;
    }
}
