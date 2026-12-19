CREATE TABLE vehicle (
    id          varchar(16) PRIMARY KEY,
    plate       varchar(10) UNIQUE,
    model       varchar(60),
    speed_limit_kmh smallint,
    active       boolean  NOT NULL DEFAULT true,
    created_at      timestamptz NOT NULL DEFAULT now()
);