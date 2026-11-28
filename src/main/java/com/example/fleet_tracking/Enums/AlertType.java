package com.example.fleet_tracking.Enums;

//here are the alert types, if a vehicle triggers an alert on the list, a call will be placed.
public enum AlertType {
    OVERSPEED,
    GEOFENCE_ENTER,
    GEOFENCE_EXIT,
    PROLONGED_STOP,
    SIGNAL_LOST,
    PIPELINE_STALLED
}
