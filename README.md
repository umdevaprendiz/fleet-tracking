# Fleet Tracking and IoT Telemetry

Real-time fleet tracking, with a Spring Boot back end and a React front end. Simulated vehicles publish their position to Kafka, the processor validates, deduplicates and enriches each reading, applies business rules (speeding, virtual fences, prolonged stops, signal loss) and delivers the result to a live map over WebSocket.

> **Status: under development.** The front end runs on its own, with a truck simulated in the browser and registrations kept in `localStorage`. On the back end, the domain model, the deduplication store, the Docker Compose infrastructure and the first two migrations exist. The simulator, the Kafka consumer, the rules and the API are still on the [roadmap](#roadmap), so the two sides are not connected yet.

## Front end

The interface is in Portuguese and has four tabs, in a side rail:

| Tab | What it shows |
|---|---|
| Objetivo (goal) | What the software is for, with a speedometer around a turning 3D truck, over the 3D map |
| Cadastro (registration) | Trucks registered by licence plate and parked in yard slots, each with a truck type |
| Mapa ao vivo (live map) | A 3D map that follows the simulated truck `V-001`, the received positions and the alerts, plus a flat city view |
| Funcionalidades (features) | The features of the system |

There are 11 truck types, drawn with CSS 3D and inline SVG (no 3D library and no model files). The truck on the map changes to the next type on every page load. The type chosen at registration is saved, but the yard and the map do not use it yet.

## How it works

This is the target design; the [roadmap](#roadmap) shows what exists.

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

### Using it with real vehicles

In a company, a GPS tracker with a SIM card (or an app on the driver's phone) would take the place of the simulator. Trackers should not reach Kafka directly: an ingestion gateway would receive their data, check that the device is registered to a vehicle, convert it to `TelemetryEvent` and publish it to `fleet.telemetry`. Everything from Kafka onwards stays the same. [Traccar](https://www.traccar.org/), which is open source, speaks the protocols of many trackers and can sit in front of the gateway.

The gateway is not built and is not on the roadmap. Production use would also need authentication, a map tile provider suited to commercial use, and telling drivers that they are tracked (location is personal data under Brazil's LGPD).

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
| Frontend | React 19, TypeScript, Vite, Leaflet with OpenStreetMap, Lucide icons, CSS 3D |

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

The back end is a single Maven module, with classes organized by type under `com.example.fleet_tracking`:

```
src/main/java/com/example/fleet_tracking/
├── Enums/         domain states and types (AlertType, AlertStatus, VehicleStatus, GeofenceType...)
├── config/        configuration (ClockConfig and FleetProperties, still empty)
├── exceptions/    domain exceptions (InvalidTransitionException)
├── models/        JPA entities (Vehicle, Geofence, Alert, Route)
├── records/       immutable types (AlertDetails and its variants, PositionRow)
├── repository/    data access (DedupStore, backed by Redis)
└── services/      application logic (TelemetryProcessingService, still empty)

src/main/resources/db/migration/    V1__extensions.sql, V2__vehicle.sql
```

There is no `controller/` folder yet.

The front end is organized by functionality:

```
frontend/src/
├── App.tsx           side rail and the current page
└── modules/
    ├── navigation/   side rail
    ├── objective/    first page
    ├── vehicles/     registration and yard
    ├── live-map/     live map page
    ├── map-3d/       tilted 3D map and the truck on it
    ├── trucks/       the truck models and the type picker
    ├── simulation/   truck simulated in the browser
    ├── telemetry/    received positions
    ├── alerts/       alert list
    ├── feature-list/ features page
    └── themes/       earlier layout experiments, not in use
```

## Running

### Front end

Requires Node.js 20.19 or later in the 20 line, or 22.12 or later. It does not need the back end, only an internet connection for the map tiles.

```powershell
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`. To check the code, use `npm run build` and `npm run lint`.

### Local infrastructure

Requires Docker with Docker Compose.

```powershell
docker compose up -d
```

The `docker-compose.yaml` at the project root starts PostgreSQL with PostGIS, Redis and Kafka (KRaft, a single node). A `kafka-init` container creates the topics and exits, and Kafka UI shows them in the browser.

| Service | Address |
|---|---|
| PostgreSQL | `localhost:5434` (database, user and password: `fleet`) |
| Redis | `localhost:6379` |
| Kafka | `localhost:9092` |
| Kafka UI | `http://localhost:8081` |

### Application

Requires JDK 21 or later.

```powershell
.\mvnw.cmd spring-boot:run
```

On Linux and macOS, use `./mvnw spring-boot:run`.

The application does not start yet: the `pom.xml` does not have the Kafka, Flyway, PostgreSQL driver and validation dependencies, `application.yml` is empty and `application.properties` only sets the application name. The migrations will run once Flyway is added. Those pieces are part of step 1 of the roadmap.

### Tests

```powershell
.\mvnw.cmd test
```

The project compiles, but the only existing test, `contextLoads`, fails today with `Failed to determine a suitable driver class`: there is no PostgreSQL driver or database URL configured. It should pass once step 1 is done and the infrastructure is up.

## Roadmap

Back end:

- [ ] **1. Setup:** `docker-compose.yaml` and the first two migrations are done; `pom.xml` dependencies, `application.yml` and configuration classes are missing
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

Front end:

- [x] Goal page, registration with yard and live map with a browser simulation
- [x] 11 truck types, changing on each page load
- [x] Truck type picker at registration
- [ ] Truck type in the vehicle details, the yard and the map
- [ ] Connection to the back end (REST and STOMP)

## Design decisions

- **A single Maven module.** The specification suggests three modules. A single one keeps the build and the navigation simpler while the project is small.
- **Folders by class type** on the back end, instead of packages by feature. The front end is the other way around, with one folder per functionality.
- **Lombok.** `@Getter` and `@NoArgsConstructor(access = PROTECTED)` on entities, `@RequiredArgsConstructor` for dependency injection. `@Data` and `@Setter` are not used: state changes go through business methods (`Alert.acknowledge`, `Alert.resolve`, `Geofence.update`).
- **Entities protect their own rules.** `Alert` and `Geofence` are created through static factory methods (`Alert.open`, `Geofence.create`) and `Vehicle` through its constructor, which set the defaults (generated id, active, status `OPEN`).
- **`@Version` as `Long`.** With the id generated in the application, a null value is what tells Spring Data the entity is new and must be inserted.
- **Deduplication in Redis**, not in the database: `SET NX` with a TTL is atomic and cheap, and a repeated reading causes no write to PostgreSQL.
- **Layered architecture with a dependency rule.** Interfaces (ports) only at the I/O edges and only when needed, instead of a full hexagonal architecture.
