-- low consumption below the 4.2 kW external limit: one wallbox at 6 A on one phase
UPDATE configs SET value = '{"template":"demo-meter","usage":"grid","power":"2500","currentL1":"11","currentL2":"5","currentL3":"5"}' WHERE id = 1;
UPDATE configs SET value = '{"template":"demo-charger","status":"C","power":"1400","enabled":"true"}' WHERE id = 2;
UPDATE configs SET value = '{"template":"demo-charger","status":"A","power":"0","enabled":"false"}' WHERE id = 3;
UPDATE configs SET value = '{"template":"demo-heatpump","operationMode":"standby","power":"0","enabled":"true"}' WHERE id = 5;
