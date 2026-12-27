---
title: "Meer geweldige projecten"
description: "Hier vindt u communityprojecten die op evcc voortbouwen, van Grafana-dashboards en E-Ink-displays tot automatiseringen die prijslimieten en netpieken bijsturen."
translatedFrom: "858fe41ab9e8"
---

De evcc-community is een creatieve groep.
Of het nu om een dashboard, een ledring of een menubalkapp gaat: hier vindt u geweldige projecten die evcc nog beter maken.
Ze worden allemaal onafhankelijk door hun makers ontwikkeld en maken geen deel uit van evcc.

## Displays, dashboards & apps {#displays}

- [ha-puzzles/evcc-grafana-dashboards](https://github.com/ha-puzzles/evcc-grafana-dashboards): Grafana-dashboards voor het visualiseren van laadsessies en energiegegevens
- [mkshb/hass-evcc-card](https://github.com/mkshb/hass-evcc-card): Lovelace-kaart die het evcc-overzicht in Home Assistant-dashboards toont
- [powelllens/evcc_eink_monitor](https://github.com/powelllens/evcc_eink_monitor): E-Ink-display dat de actuele evcc-status toont
- [maschiach/evcc_power_ring](https://github.com/maschiach/evcc_power_ring): ledring die de actuele evcc-status visualiseert
- [fabiofdsantos/EVCCStatusBar](https://github.com/fabiofdsantos/EVCCStatusBar): macOS-menubalkapp met live energieoverzicht en laadstatus
- [tobymarks/evcc-garage-display](https://github.com/tobymarks/evcc-garage-display): touchscreen naast de lader (ESP32-4848S040C) dat het laadvermogen en het aandeel zonne-energie toont en tussen laadmodi schakelt; de firmware installeert u rechtstreeks vanuit de browser
- [flushbug/wallbox-knob-display](https://github.com/flushbug/wallbox-knob-display): rond draaiknopdisplay naast de lader (ESP32-C3) dat zonne- en laadvermogen, batterijniveaus en actieve fasen toont en tussen laadmodi schakelt. Het draait als ESPHome-pakket voor Home Assistant of als zelfstandige firmware die rechtstreeks met evcc communiceert.
- [andig/evcc-knob](https://github.com/andig/evcc-knob): afstandsbediening voor de M5Stack Dial die de laadstatus, energiestroom en het laadplan toont, met de draairing de laadmodus en laadlimiet instelt en voertuigen via een RFID-tag toewijst
- [mheckner/evcc-knob-display](https://github.com/mheckner/evcc-knob-display): rond display met draairing (ESP32-S3, Waveshare 1,8 inch of Elecrow 2,1 inch) dat de laadstatus, energiestroom en het laadplan toont en de laadmodus en laadlimiet instelt, met een ontwerp gebaseerd op evcc-knob
- [BraweProg2/evcc-Charge-Report-Generator](https://github.com/BraweProg2/evcc-Charge-Report-Generator): Een klein desktopprogramma dat een export van evcc-laadsessies (.xlsx, .csv of .json) inleest, u de facturatiemaand, de bestuurder, het laadpunt, de identificatiecode, het voertuig en de energieprijs laat kiezen en een pdf-rapport met de laadsessies op één of meer A4-pagina’s aanmaakt.
- [marcklingen/evcc-optimizer-plan-view](https://github.com/marcklingen/evcc-optimizer-plan-view): archiveert plannen van de evcc-optimizer en vergelijkt een opgeslagen plan met de waarden die evcc heeft vastgelegd voor zonne-energie, batterij, laden, net en energieprijzen

## Automatiseringen & aansturing {#automations}

- [ohAnd/EOS_connect](https://github.com/ohAnd/EOS_connect): koppelt de EOS-energieoptimalisator aan evcc en toont de resultaten op een eigen webpagina
- [mafeko/ladegast](https://github.com/mafeko/ladegast): Laat gasten met een persoonlijke link en pincode bij uw lader laden. Zij wisselen van laadmodus en zien hun eigen laadsessies en kosten, evcc blijft privé.
- [mobilewhatelse/viertelstunden-waechter](https://github.com/mobilewhatelse/viertelstunden-waechter): Home Assistant-integratie die de hoogste netafname per kwartier onder een limiet houdt voor vermogensgebaseerde nettarieven. Ze stelt alleen een bovengrens in op het laadpunt, zodat uw evcc-instantie daaronder blijft regelen.
- [jmerhar/evcc-smart-limit](https://github.com/jmerhar/evcc-smart-limit): zet het prijslimiet voor slim laden van het laadpunt op de prijs van de goedkoopste uren van de afgelopen week plus de voorspelling, afgestemd op de energie die het voertuig nog nodig heeft. Voor voertuigen die onregelmatig laden, zonder laadplan of vertrektijd

Ontbreekt er een project?
[Bewerk deze pagina](https://github.com/evcc-io/docs/edit/main/src/content/docs/en/smarthome/awesome.md) om het toe te voegen.
