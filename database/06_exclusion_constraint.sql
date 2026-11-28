CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE bookings
ADD CONSTRAINT excl_bookings_no_overlap
EXCLUDE USING gist (
    space_id WITH =,
    tsrange(start_datetime, end_datetime) WITH &&
)
WHERE (status IN ('PENDING', 'APPROVED'));