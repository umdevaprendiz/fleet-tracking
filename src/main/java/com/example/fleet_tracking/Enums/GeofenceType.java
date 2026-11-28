package com.example.fleet_tracking.Enums;

public enum GeofenceType {
    DEPOT,
    CUSTOMER,
    SCHOOL_ZONE,
    RESTRICTED,
    OPERATION_AREA;


    public AlertSeverity entrySeverity() {
        return this == RESTRICTED ? AlertSeverity.CRITICAL : AlertSeverity.INFO;
    }


    public AlertSeverity exitSeverity() {
        return this == OPERATION_AREA ? AlertSeverity.CRITICAL : AlertSeverity.INFO;
    }
}
