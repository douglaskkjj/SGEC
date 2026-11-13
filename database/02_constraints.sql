-- Disponibilidade pertence a um espaco
ALTER TABLE space_availability
ADD CONSTRAINT fk_availability_space
FOREIGN KEY (space_id)
REFERENCES spaces(id)
ON DELETE CASCADE;


-- Reserva pertence a um usuario
ALTER TABLE bookings
ADD CONSTRAINT fk_booking_user
FOREIGN KEY (user_id)
REFERENCES users(id)
ON DELETE RESTRICT;


-- Reserva pertence a um espaco
ALTER TABLE bookings
ADD CONSTRAINT fk_booking_space
FOREIGN KEY (space_id)
REFERENCES spaces(id)
ON DELETE RESTRICT;


-- Reserva pode pertencer a uma empresa
ALTER TABLE bookings
ADD CONSTRAINT fk_booking_company
FOREIGN KEY (company_id)
REFERENCES companies(id)
ON DELETE SET NULL;


-- Historico pertence a uma reserva
ALTER TABLE booking_status_history
ADD CONSTRAINT fk_history_booking
FOREIGN KEY (booking_id)
REFERENCES bookings(id)
ON DELETE CASCADE;


-- Historico registra quem realizou a alteracao
ALTER TABLE booking_status_history
ADD CONSTRAINT fk_history_user
FOREIGN KEY (changed_by_user_id)
REFERENCES users(id)
ON DELETE SET NULL;


-- Bloqueio pertence a um espaco
ALTER TABLE space_blocks
ADD CONSTRAINT fk_block_space
FOREIGN KEY (space_id)
REFERENCES spaces(id)
ON DELETE RESTRICT;


-- Bloqueio registra quem o criou
ALTER TABLE space_blocks
ADD CONSTRAINT fk_block_user
FOREIGN KEY (created_by_user_id)
REFERENCES users(id)
ON DELETE SET NULL;
