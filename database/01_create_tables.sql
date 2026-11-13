
-- Tabela de disponibilidade dos espacos

CREATE TABLE space_availability (
    id SERIAL PRIMARY KEY,
    space_id INTEGER NOT NULL,
    day_of_week SMALLINT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_availability_day
        CHECK (day_of_week BETWEEN 0 AND 6),

    CONSTRAINT chk_availability_time
        CHECK (start_time < end_time)
);



-- Tabela de reservas
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    space_id INTEGER NOT NULL,
    company_id INTEGER,
    start_datetime TIMESTAMP NOT NULL,
    end_datetime TIMESTAMP NOT NULL,
    purpose TEXT,
    participants INTEGER NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_booking_dates
        CHECK (start_datetime < end_datetime),

    CONSTRAINT chk_booking_participants
        CHECK (participants > 0),

    CONSTRAINT chk_booking_status
        CHECK (status IN (
            'PENDING',
            'APPROVED',
            'REJECTED',
            'CANCELLED'
        ))
);

-- Tabela de historico das reservas
CREATE TABLE booking_status_history (
    id SERIAL PRIMARY KEY,
    booking_id INTEGER NOT NULL,
    changed_by_user_id INTEGER,
    previous_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    notes TEXT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_history_new_status
        CHECK (new_status IN (
            'PENDING',
            'APPROVED',
            'REJECTED',
            'CANCELLED'
        )),

    CONSTRAINT chk_history_previous_status
        CHECK (
            previous_status IS NULL OR
            previous_status IN (
                'PENDING',
                'APPROVED',
                'REJECTED',
                'CANCELLED'
            )
        )
);

-- Tabela de bloqueios dos espacos
CREATE TABLE space_blocks (
    id SERIAL PRIMARY KEY,
    space_id INTEGER NOT NULL,
    created_by_user_id INTEGER,
    start_datetime TIMESTAMP NOT NULL,
    end_datetime TIMESTAMP NOT NULL,
    reason TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_space_block_dates
        CHECK (start_datetime < end_datetime)
);
