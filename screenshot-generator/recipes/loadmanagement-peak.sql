-- grid import peak: experimental feature for Austria and Belgium
INSERT INTO settings("key", value) VALUES('experimental', 'true');
INSERT INTO settings("key", value) VALUES('country', 'AT');
INSERT INTO settings("key", value) VALUES('gridPeakBaseline', '8000');

-- consumption below the peak: one wallbox at 16 A on one phase
UPDATE configs SET value = '{"template":"demo-meter","usage":"grid","power":"4800","currentL1":"21","currentL2":"5","currentL3":"5"}' WHERE id = 1;
UPDATE configs SET value = '{"template":"demo-charger","status":"C","power":"3700","enabled":"true"}' WHERE id = 2;
UPDATE configs SET value = '{"template":"demo-charger","status":"A","power":"0","enabled":"false"}' WHERE id = 3;
UPDATE configs SET value = '{"template":"demo-heatpump","operationMode":"standby","power":"0","enabled":"true"}' WHERE id = 5;
