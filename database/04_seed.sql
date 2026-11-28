CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO companies (name, corporate_name, trade_name, cnpj, email, phone)
VALUES
    ('Tech Solutions', 'Tech Solutions LTDA', 'Tech Solutions',
     '11222333000181', 'contato@techsolutions.com', '(48) 99999-1111');

INSERT INTO users (name, email, password_hash, role, cpf_cnpj, company_id)
VALUES
    ('Administrador', 'admin@sgec.com',
     crypt('AdminTeste123!', gen_salt('bf', 10)), 'ADMIN', NULL, NULL),
    ('João Silva', 'joao@email.com',
     crypt('Senha123!', gen_salt('bf', 10)), 'USER', '12345678909', 1);

INSERT INTO spaces (name, description, type, capacity, location)
VALUES
    ('Sala de Reunião 01', 'Sala equipada para reuniões', 'MEETING_ROOM', 10, 'Bloco A'),
    ('Laboratório de Informática', 'Laboratório com computadores', 'LAB', 25, 'Bloco B'),
    ('Espaço Coworking', 'Espaço compartilhado de trabalho', 'COWORKING', 15, 'Bloco C');

INSERT INTO space_availability (space_id, day_of_week, start_time, end_time)
VALUES
    (1,1,'08:00','18:00'),(1,2,'08:00','18:00'),(1,3,'08:00','18:00'),(1,4,'08:00','18:00'),(1,5,'08:00','18:00'),
    (2,1,'08:00','22:00'),(2,2,'08:00','22:00'),(2,3,'08:00','22:00'),(2,4,'08:00','22:00'),(2,5,'08:00','22:00'),
    (3,1,'08:00','20:00'),(3,2,'08:00','20:00'),(3,3,'08:00','20:00'),(3,4,'08:00','20:00'),(3,5,'08:00','20:00');

INSERT INTO bookings
    (user_id, space_id, company_id, start_datetime, end_datetime, purpose, participants, status)
VALUES
    (2, 1, 1,
     CURRENT_DATE + INTERVAL '1 day' + TIME '09:00',
     CURRENT_DATE + INTERVAL '1 day' + TIME '10:00',
     'Reunião de planejamento', 5, 'PENDING'),
    (2, 2, 1,
     CURRENT_DATE + INTERVAL '2 days' + TIME '14:00',
     CURRENT_DATE + INTERVAL '2 days' + TIME '16:00',
     'Aula prática de programação', 20, 'APPROVED');

INSERT INTO booking_status_history
    (booking_id, changed_by_user_id, previous_status, new_status, notes)
VALUES
    (1, 2, NULL, 'PENDING', 'Reserva criada'),
    (2, 2, NULL, 'PENDING', 'Reserva criada'),
    (2, 1, 'PENDING', 'APPROVED', 'Reserva aprovada');

INSERT INTO space_blocks (space_id, created_by_user_id, start_datetime, end_datetime, reason)
VALUES
    (3, 1,
     CURRENT_DATE + INTERVAL '3 days' + TIME '13:00',
     CURRENT_DATE + INTERVAL '3 days' + TIME '13:00' + INTERVAL '2 hours',
     'Manutenção programada');