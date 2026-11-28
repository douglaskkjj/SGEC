-- Tabela de empresas
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    corporate_name VARCHAR(150) NOT NULL,
    trade_name VARCHAR(150),
    cnpj VARCHAR(18) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de usuários
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CLIENT',
    cpf_cnpj VARCHAR(18),
    company_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_user_role
        CHECK (role IN ('ADMIN', 'CLIENT', 'RECEPTION'))
);

-- Tabela de espaços
CREATE TABLE spaces (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    type VARCHAR(30) NOT NULL,
    capacity INTEGER NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,

    CONSTRAINT chk_space_capacity
        CHECK (capacity > 0),

    CONSTRAINT chk_space_type
        CHECK (type IN ('COWORKING', 'LAB', 'MEETING_ROOM'))
);

-- Relacionamento entre usuários e empresas
ALTER TABLE users
ADD CONSTRAINT fk_user_company
FOREIGN KEY (company_id)
REFERENCES companies(id)
ON DELETE SET NULL;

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
