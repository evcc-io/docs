-- no circuits yet: grid meter and devices only
DELETE FROM configs WHERE class = 6;
UPDATE configs SET value = json_remove(value, '$.circuit') WHERE class = 5;
