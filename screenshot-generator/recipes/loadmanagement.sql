BEGIN;

CREATE TABLE IF NOT EXISTS `configs` (
    `id` integer PRIMARY KEY AUTOINCREMENT
  , `class` integer
  , `type` text
  , `title` text
  , `icon` text
  , `product` text
  , `value` text
);
CREATE TABLE IF NOT EXISTS `settings` (
    `key` text
  , `value` text
  , PRIMARY KEY(`key`)
);

-- grid meter: house consumption plus all charging points and the heat pump
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(1, 2, 'template', '', '', 'Demo meter', '{"template":"demo-meter","usage":"grid","power":"21200","currentL1":"31","currentL2":"30","currentL3":"32"}');

-- chargers
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(2, 1, 'template', '', '', 'Demo charger', '{"template":"demo-charger","status":"C","power":"11000","enabled":"true"}');
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(3, 1, 'template', '', '', 'Demo charger', '{"template":"demo-charger","status":"C","power":"6200","enabled":"true"}');
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(4, 1, 'template', '', '', 'Demo charger', '{"template":"demo-charger","status":"A","power":"0","enabled":"false"}');
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(5, 1, 'template', '', '', 'Demo heat pump', '{"template":"demo-heatpump","operationMode":"heating","power":"2500","enabled":"true"}');

-- circuits: Grid connection (grid meter) > Garage, Grid connection > Carport
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(6, 6, 'template', 'Grid connection', '', 'Static circuit', '{"template":"static","parent":"","meter":"db:1","maxpower":30000,"maxcurrent":63}');
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(7, 6, 'template', 'Garage', '', 'Static circuit', '{"template":"static","parent":"db:6","maxcurrent":25}');
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(8, 6, 'template', 'Carport', '', 'Static circuit', '{"template":"static","parent":"db:6","maxcurrent":16}');

-- charging points and heater
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(9, 5, '', '', '', '', '{"title":"Wallbox left","charger":"db:2","circuit":"db:7","phasesConfigured":3,"minCurrent":6,"maxCurrent":16,"mode":"now","soc":{"poll":{"mode":"charging","interval":3600000000000},"estimate":true},"thresholds":{"enable":{"delay":60000000000,"threshold":0},"disable":{"delay":180000000000,"threshold":0}}}');
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(10, 5, '', '', '', '', '{"title":"Wallbox right","charger":"db:3","circuit":"db:7","phasesConfigured":3,"minCurrent":6,"maxCurrent":16,"mode":"now","soc":{"poll":{"mode":"charging","interval":3600000000000},"estimate":true},"thresholds":{"enable":{"delay":60000000000,"threshold":0},"disable":{"delay":180000000000,"threshold":0}}}');
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(11, 5, '', '', '', '', '{"title":"Wallbox guest","charger":"db:4","circuit":"db:8","phasesConfigured":3,"minCurrent":6,"maxCurrent":16,"mode":"now","soc":{"poll":{"mode":"charging","interval":3600000000000},"estimate":true},"thresholds":{"enable":{"delay":60000000000,"threshold":0},"disable":{"delay":180000000000,"threshold":0}}}');
INSERT INTO configs(id, class, type, title, icon, product, value) VALUES(12, 5, '', '', '', '', '{"title":"Heat pump","charger":"db:5","circuit":"db:6","phasesConfigured":3,"minCurrent":6,"maxCurrent":16,"mode":"now","soc":{"poll":{"mode":"charging","interval":3600000000000},"estimate":true},"thresholds":{"enable":{"delay":60000000000,"threshold":0},"disable":{"delay":180000000000,"threshold":0}}}');

INSERT INTO settings("key", value) VALUES('gridMeter', 'db:1');

COMMIT;
