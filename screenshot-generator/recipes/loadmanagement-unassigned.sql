-- carport wallbox waits in the "Not assigned" pool
UPDATE configs SET value = json_remove(value, '$.circuit') WHERE id = 11;
