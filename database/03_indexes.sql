-- Índice para buscar reservas de um usuário
CREATE INDEX idx_bookings_user_id
ON bookings(user_id);

-- Índice para buscar reservas de um espaço por período
CREATE INDEX idx_bookings_space_period
ON bookings(space_id, start_datetime, end_datetime);

-- Índice para filtrar reservas pelo status
CREATE INDEX idx_bookings_status
ON bookings(status);

-- Índice para consultar os horários disponíveis de um espaço
CREATE INDEX idx_availability_space_day
ON space_availability(space_id, day_of_week);

-- Índice para consultar o histórico de uma reserva
CREATE INDEX idx_history_booking_date
ON booking_status_history(booking_id, changed_at DESC);

-- Índice para consultar bloqueios de um espaço por período
CREATE INDEX idx_blocks_space_period
ON space_blocks(space_id, start_datetime, end_datetime);