---
title: "Flere seje projekter"
description: "Fællesskabsprojekter, der bygger på evcc, fra Grafana-dashboards og E-Ink-skærme til automatiseringer, der justerer prisgrænser og effekttoppe fra elnettet."
translatedFrom: "858fe41ab9e8"
---

evcc-fællesskabet er en kreativ flok.
Uanset om det er et dashboard, en LED-ring eller en app til menulinjen: her finder du seje projekter, der gør evcc endnu bedre.
De udvikles alle selvstændigt af deres forfattere og er ikke en del af evcc.

## Skærme, dashboards og apps {#displays}

- [ha-puzzles/evcc-grafana-dashboards](https://github.com/ha-puzzles/evcc-grafana-dashboards): Grafana-dashboards til visualisering af opladningssessioner og energidata
- [mkshb/hass-evcc-card](https://github.com/mkshb/hass-evcc-card): Lovelace-kort, der viser evcc-oversigten i Home Assistant-dashboards
- [powelllens/evcc_eink_monitor](https://github.com/powelllens/evcc_eink_monitor): E-Ink-skærm, der viser den aktuelle evcc-status
- [maschiach/evcc_power_ring](https://github.com/maschiach/evcc_power_ring): LED-ring, der visualiserer den aktuelle evcc-status
- [fabiofdsantos/EVCCStatusBar](https://github.com/fabiofdsantos/EVCCStatusBar): app til macOS-menulinjen med live-energioversigt og opladningsstatus
- [tobymarks/evcc-garage-display](https://github.com/tobymarks/evcc-garage-display): touchskærm ved siden af opladeren (ESP32-4848S040C), der viser ladeeffekt og solandel, skifter ladetilstand og kan installeres direkte fra browseren
- [flushbug/wallbox-knob-display](https://github.com/flushbug/wallbox-knob-display): rund drejeknapskærm ved siden af opladeren (ESP32-C3), der viser soleffekt og ladeeffekt, opladningsniveauer og aktive faser og skifter ladetilstand. Den kører som ESPHome-pakke til Home Assistant eller som selvstændig firmware, der kommunikerer direkte med evcc.
- [andig/evcc-knob](https://github.com/andig/evcc-knob): fjernbetjening til M5Stack Dial, der viser opladningsstatus, energiflow og ladeplan, lader dig indstille ladetilstand og ladegrænse med drejeringen og tildeler køretøjer via RFID-brikker
- [mheckner/evcc-knob-display](https://github.com/mheckner/evcc-knob-display): rund skærm med drejering (ESP32-S3, Waveshare 1,8″ eller Elecrow 2,1″) og et design baseret på evcc-knob; skærmen viser opladningsstatus, energiflow og ladeplan og lader dig indstille ladetilstand og ladegrænse
- [BraweProg2/evcc-Charge-Report-Generator](https://github.com/BraweProg2/evcc-Charge-Report-Generator): Et lille skrivebordsprogram, der læser en eksport af opladningssessioner fra evcc (.xlsx, .csv eller .json), lader dig vælge afregningsmåned, fører, ladepunkt, identifikator, køretøj og elpris og genererer en PDF-rapport med opladningssessionerne på én eller flere A4-sider.
- [marcklingen/evcc-optimizer-plan-view](https://github.com/marcklingen/evcc-optimizer-plan-view): arkiverer planer fra evccs optimizer og sammenligner en gemt plan med de værdier for sol, batteri, opladning, elnet og energipriser, som evcc har registreret

## Automatisering og styring {#automations}

- [ohAnd/EOS_connect](https://github.com/ohAnd/EOS_connect): forbinder energioptimeringen EOS med evcc og viser resultaterne på sin egen webside
- [mafeko/ladegast](https://github.com/mafeko/ladegast): Lad gæster lade ved din oplader med et personligt link og en PIN-kode. De skifter ladetilstand og ser deres egne opladningssessioner og omkostninger, mens evcc forbliver privat.
- [mobilewhatelse/viertelstunden-waechter](https://github.com/mobilewhatelse/viertelstunden-waechter): Home Assistant-integration, der holder den højeste import fra elnettet pr. kvarter under en grænse ved effektbaserede nettariffer. Den sætter kun et loft på ladepunktet, så din evcc-instans fortsat regulerer under det.
- [jmerhar/evcc-smart-limit](https://github.com/jmerhar/evcc-smart-limit): sætter ladepunktets prisgrænse for smart opladning fra elnettet til prisen for de billigste timer i den forgangne uge plus prognosen, tilpasset den energi, bilen stadig mangler. Til biler, der lades uregelmæssigt, uden ladeplan eller afgangstidspunkt.

Mangler der et projekt?
[Rediger denne side](https://github.com/evcc-io/docs/edit/main/src/content/docs/en/smarthome/awesome.md) for at tilføje det.
