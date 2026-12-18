CREATE TABLE IF NOT EXISTS `settings` (
    `key` text
  , `value` text
  , PRIMARY KEY(`key`)
);
CREATE TABLE IF NOT EXISTS `configs` (`id` integer PRIMARY KEY AUTOINCREMENT,`class` integer,`type` text,`disable` numeric,`title` text,`icon` text,`product` text,`value` text);

-- grid import: merged tariff, one day of known prices (1) continued by estimates (2)
-- grid export: fixed 7 ct/kWh that drops to zero while the market price is negative (4)
INSERT INTO configs (id, class, type, disable, title, icon, product, value) VALUES
  (1, 4, 'template', 0, '', '', 'Demo Market Price', '{"template":"demo-dynamic-grid","min":-0.04,"max":0.18,"days":1,"knowndays":1,"charges":0.15,"tax":0.19}'),
  (2, 4, 'template', 0, '', '', 'Demo Market Price', '{"template":"demo-dynamic-grid","min":-0.04,"max":0.18,"days":5,"knowndays":0,"charges":0.15,"tax":0.19}'),
  (3, 4, 'template', 0, '', '', 'Merged tariff', '{"template":"merged","primary":"db:1","secondary":"db:2"}'),
  (4, 4, 'template', 0, '', '', 'Demo Market Price', '{"template":"demo-dynamic-grid","min":-0.04,"max":0.18,"days":5,"knowndays":1,"noise":0,"formula":"rate := 0.07; if price < 0 { rate = 0 }; rate"}'),
  (5, 4, 'template', 0, '', '', 'Demo CO₂ Forecast', '{"template":"demo-co2-forecast"}'),
  (6, 4, 'template', 0, 'South roof', '', 'Demo PV Forecast', '{"template":"demo-solar-forecast"}'),
  (7, 4, 'template', 0, '', '', 'Demo Temperature Forecast', '{"template":"demo-temperature-forecast"}');

INSERT INTO settings (key, value) VALUES
  ('tariffRefs', '{"grid":"db:3","feedIn":"db:4","co2":"db:5","planner":"","solar":["db:6"],"temperature":"db:7"}');
