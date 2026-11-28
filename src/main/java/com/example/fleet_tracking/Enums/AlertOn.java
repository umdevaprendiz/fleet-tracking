package com.example.fleet_tracking.Enums;

public enum AlertOn {
    ENTER,
    EXIT,
    BOTH;

    public boolean onEnter() {
        return this == ENTER || this == BOTH;
    }

    public boolean onExit() {
        return this == EXIT || this == BOTH;
    }
}
