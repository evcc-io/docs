CREATE TABLE IF NOT EXISTS `settings` (
    `key` text
  , `value` text
  , PRIMARY KEY(`key`)
);
CREATE TABLE IF NOT EXISTS `configs` (`id` integer PRIMARY KEY AUTOINCREMENT,`class` integer,`type` text,`disable` numeric,`title` text,`icon` text,`product` text,`value` text);

-- SG Ready heat pump via nested Shelly relay, dedicated energy meter and dedicated temperature sensor
INSERT INTO configs (id, class, type, disable, title, icon, product, value) VALUES
  (1, 1, 'custom', 0, '', '', 'Shelly Plus 1', '{"enable":{"source":"js","script":""},"enabled":{"source":"js","script":"false"},"status":{"source":"js","script":"\"B\""},"maxcurrent":{"source":"js","script":"16"}}'),
  (2, 1, 'template', 0, '', '', 'SG Ready via relays', '{"template":"sgready-relays","boost":"db:1"}'),
  (3, 2, 'custom', 0, '', '', 'Shelly Pro 3EM', '{"power":{"source":"const","value":0}}'),
  (4, 10, 'custom', 0, '', '', 'Shelly Plus Add-On', '{"temp":{"source":"const","value":48.5}}'),
  (5, 5, '', 0, 'Heat pump', '', '', '{"charger":"db:2","meter":"db:3","tempSensor":"db:4","title":"Heat pump"}');
