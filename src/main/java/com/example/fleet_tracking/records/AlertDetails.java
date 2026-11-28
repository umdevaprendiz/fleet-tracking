package com.example.fleet_tracking.records;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

// Dados específicos de cada tipo de alerta, gravados na coluna jsonb alert.details. //
// Aqui será especificado sobre os detalhes de cada tipo de alerta //
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "kind")
@JsonSubTypes({
        @JsonSubTypes.Type(value = OverspeedDetails.class, name = "OVERSPEED"),
        @JsonSubTypes.Type(value = GeofenceDetails.class, name = "GEOFENCE"),
        @JsonSubTypes.Type(value = StopDetails.class, name = "STOP"),
        @JsonSubTypes.Type(value = SignalLostDetails.class, name = "SIGNAL_LOST"),
        @JsonSubTypes.Type(value = PipelineDetails.class, name = "PIPELINE")
})
public sealed interface AlertDetails
        permits OverspeedDetails, GeofenceDetails, StopDetails, SignalLostDetails, PipelineDetails {
}
