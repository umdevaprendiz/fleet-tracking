# Fleet Tracking and IoT Telemetry

Back end for real-time fleet tracking. Simulated vehicles publish their position to Kafka, a Spring Boot processor validates, deduplicates and enriches each reading, applies business rules (speeding, virtual fences, prolonged stops, signal loss) and delivers the result to a live map over WebSocket.

> **Status: under development.** The domain model and the deduplication store exist. The local infrastructure, the simulator, the Kafka consumer, the rules and the API are still on the [roadmap](#roadmap). The [Running](#running) section says what works today.

## How it works

```mermaid
flowchart LR
    SIM[Vehicle simulator] -->|fleet.telemetry| KAFKA[(Kafka)]
    KAFKA --> PROC[Processor<br/>Spring Boot]
    PROC -->|rejected| DLQ[fleet.telemetry.dlq]
    PROC --> REDIS[(Redis<br/>current position,<br/>deduplication,<br/>rule state)]
    PROC --> PG[(PostgreSQL + PostGIS<br/>history, alerts,<br/>geofences)]
    PROC -->|fleet.alerts| KAFKA
    PROC -->|STOMP| WS[WebSocket]
    WS --> MAP[Live map<br/>React]
```

1. **Simulator:** each vehicle follows a route and publishes a reading (`TelemetryEvent`) to the `fleet.telemetry` topic, keyed by `vehicleId`.
2. **Validation:** the processor rejects invalid readings (broken JSON, missing field, impossible coordinate, GPS jump) and sends them to the DLQ with a rejection code.
3. **Idempotency:** each reading's `eventId` is written to Redis with `SET NX` and a 10-minute TTL. A repeated reading is dropped.
4. **State:** the latest position of each vehicle is kept in Redis, which allows querying the whole fleet and searching by radius.
5. **Rules:** each reading goes through the rules, which open, update or resolve alerts.
6. **Delivery:** positions and alerts go out over STOMP, and the route history is written in batches to PostGIS.

## Stack

| Layer | Technology |
|---|---|
| Language | Java 21 |
| Framework | Spring Boot 4.2.0 (Web MVC, WebSocket/STOMP, Data JPA, JDBC, Data Redis) |
| Messaging | Apache Kafka |
| Cache and state | Redis |
| Database | PostgreSQL with PostGIS (Hibernate Spatial) |
| Migrations | Flyway |
| Boilerplate | Lombok |
| Build | Maven (Maven Wrapper included) |
| Frontend (planned) | React + map, over STOMP |

## Features

The specification defines 25 features (F01 to F25) in six epics.

| Epic | Features |
|---|---|
| E1 · IoT simulation | Route catalog, movement engine, publishing to Kafka, simulator control and fault injection |
| E2 · Ingestion and processing | Consumption, validation and DLQ; idempotency and out-of-order events; movement metrics; current position in Redis; route history in PostGIS |
| E3 · Rules and alerts | Speeding, geofences, prolonged stop and signal loss, alert lifecycle |
| E4 · Real time | WebSocket gateway (STOMP) |
| E5 · Frontend | Live map, vehicle list, vehicle detail, route replay, alert center, geofences on the map, connection resilience |
| E6 · Operations and quality | Observability, test strategy, local infrastructure and CI, authentication (post-MVP) |

### Alerts

| Type | Severity |
|---|---|
| `OVERSPEED` | `WARNING` up to 20% over the limit; `CRITICAL` above that |
| `GEOFENCE_ENTER` | `INFO`; `CRITICAL` in a `RESTRICTED` zone |
| `GEOFENCE_EXIT` | `INFO`; `CRITICAL` when leaving an `OPERATION_AREA` |
| `PROLONGED_STOP` | `WARNING` |
| `SIGNAL_LOST` | `WARNING`; `CRITICAL` if the vehicle vanished at high speed |
| `PIPELINE_STALLED` | `CRITICAL` (raised by the system itself) |

An alert follows the lifecycle `OPEN` → `ACKNOWLEDGED` → `RESOLVED`, or goes straight from `OPEN` to `RESOLVED`. Any other transition throws `InvalidTransitionException`. The resolution can be `AUTO`, `MANUAL` or `SIGNAL_LOST`.

## Kafka topics

| Topic | Key | Partitions | Retention |
|---|---|---|---|
| `fleet.telemetry` | `vehicleId` | 6 | 7 days |
| `fleet.telemetry.dlq` | `vehicleId` | 1 | 14 days |
| `fleet.alerts` | `vehicleId` | 3 | 30 days |
| `fleet.positions.enriched` | `vehicleId` | 6 | 1 hour |

Using `vehicleId` as the key makes the readings of a single vehicle reach the same partition in order.

## Project structure

A single Maven module, with classes organized by type under `com.example.fleet_tracking`:

```
src/main/java/com/example/fleet_tracking/
├── Enums/         domain states and types (AlertType, AlertStatus, VehicleStatus, GeofenceType...)
├── exceptions/    domain exceptions (InvalidTransitionException)
├── models/        JPA entities (Vehicle, Geofence, Alert, Route)
├── records/       immutable types (AlertDetails and its variants, PositionRow)
├── repository/    data access (DedupStore, backed by Redis)
└── services/      application logic (TelemetryProcessingService)
```

Folders not created yet: `controller/`, `config/` and `src/main/resources/db/migration/`.

## Running

### Prerequisites

- JDK 21 or later
- Docker with Docker Compose

### Local infrastructure

PostgreSQL with PostGIS, Redis and Kafka run in containers, defined in the `docker-compose.yaml` at the project root. That file is still being written.

```powershell
docker compose up -d
```

Addresses the application expects:

| Service | Address |
|---|---|
| PostgreSQL | `localhost:5432` |
| Redis | `localhost:6379` |
| Kafka | `localhost:9092` |

### Application

```powershell
.\mvnw.cmd spring-boot:run
```

On Linux and macOS, use `./mvnw spring-boot:run`.

The `pom.xml` does not yet have the Kafka, Flyway, PostgreSQL driver and validation dependencies, and `application.properties` only sets the application name. For that reason the application does not start yet. Those pieces are part of step 1 of the roadmap.

### Tests

```powershell
.\mvnw.cmd test
```

The project compiles, but the only existing test, `contextLoads`, fails today with `Failed to determine a suitable driver class`: there is no PostgreSQL driver or database URL configured. It should pass once step 1 is done and the infrastructure is up.

## Roadmap

- [ ] **1. Setup:** `docker-compose.yaml`, `pom.xml` dependencies, `src/main/resources/application.yml`, Flyway migrations, configuration
- [ ] **2. Contracts and enums:** enums, records and entities are done; the message contracts (`TelemetryEvent`, DTOs) are missing
- [ ] **3. Minimal simulator**
- [ ] **4. Consumption, validation and DLQ**
- [ ] **5. State in Redis and fleet snapshot**
- [ ] **6. Real time (STOMP)**
- [ ] **7. Idempotency and ordering:** `DedupStore` is written, but not yet wired to the consumer
- [ ] **8. Alerts**
- [ ] **9. Rules**
- [ ] **10. History (PostGIS)**
- [ ] **11. Quality and multiple instances**

## Design decisions

- **A single Maven module.** The specification suggests three modules. A single one keeps the build and the navigation simpler while the project is small.
- **Folders by class type**, instead of packages by feature.
- **Lombok.** `@Getter` and `@NoArgsConstructor(access = PROTECTED)` on entities, `@RequiredArgsConstructor` for dependency injection. `@Data` and `@Setter` are not used: state changes go through business methods (`Alert.acknowledge`, `Alert.resolve`, `Geofence.update`).
- **Entities protect their own rules.** `Vehicle`, `Geofence` and `Alert` have constructors that set the defaults (generated id, active, status `OPEN`), so creation goes through them.
- **`@Version` as `Long`.** With the id generated in the application, a null value is what tells Spring Data the entity is new and must be inserted.
- **Deduplication in Redis**, not in the database: `SET NX` with a TTL is atomic and cheap, and a repeated reading causes no write to PostgreSQL.
- **Layered architecture with a dependency rule.** Interfaces (ports) only at the I/O edges and only when needed, instead of a full hexagonal architecture.
