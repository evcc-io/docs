---
title: "Weitere tolle Projekte"
description: "Community-Projekte rund um evcc, von Grafana-Dashboards und E-Ink-Displays bis zu Automatisierungen für Preislimits und Netzspitzen."
translatedFrom: "858fe41ab9e8"
---

Die evcc-Community ist kreativ.
Ob Dashboard, LED-Ring oder Menüleisten-App: Hier findest du tolle Projekte, die evcc noch besser machen.
Alle werden von ihren Autoren unabhängig entwickelt und sind nicht Teil von evcc.

## Anzeigen, Dashboards und Apps {#displays}

- [ha-puzzles/evcc-grafana-dashboards](https://github.com/ha-puzzles/evcc-grafana-dashboards): Grafana-Dashboards zur Visualisierung von Ladevorgängen und Energiedaten
- [mkshb/hass-evcc-card](https://github.com/mkshb/hass-evcc-card): Lovelace-Karte, die die evcc-Übersicht in Home-Assistant-Dashboards anzeigt
- [powelllens/evcc_eink_monitor](https://github.com/powelllens/evcc_eink_monitor): E-Ink-Display, das den aktuellen evcc-Status anzeigt
- [maschiach/evcc_power_ring](https://github.com/maschiach/evcc_power_ring): LED-Ring, der den aktuellen evcc-Status visualisiert
- [fabiofdsantos/EVCCStatusBar](https://github.com/fabiofdsantos/EVCCStatusBar): macOS-Menüleisten-App mit Live-Energieübersicht und Ladestatus
- [tobymarks/evcc-garage-display](https://github.com/tobymarks/evcc-garage-display): Touch-Display neben der Wallbox (ESP32-4848S040C), das Ladeleistung und PV-Anteil zeigt und die Lademodi umschaltet, und es lässt sich direkt aus dem Browser installieren
- [flushbug/wallbox-knob-display](https://github.com/flushbug/wallbox-knob-display): Rundes Display mit Drehknopf neben der Wallbox (ESP32-C3), das PV- und Ladeleistung, Ladestände und aktive Phasen zeigt und die Lademodi umschaltet. Es läuft als ESPHome-Paket für Home Assistant oder als eigenständige Firmware, die direkt mit evcc kommuniziert.
- [andig/evcc-knob](https://github.com/andig/evcc-knob): Fernbedienung für den M5Stack Dial, die Ladestatus, Energiefluss und Ladeplan anzeigt, den Lademodus und das Ladelimit per Drehring einstellt und Fahrzeuge per RFID-Tag zuordnet
- [mheckner/evcc-knob-display](https://github.com/mheckner/evcc-knob-display): rundes Display mit Drehring (ESP32-S3, Waveshare 1,8 Zoll oder Elecrow 2,1 Zoll), dessen Design auf evcc-knob basiert und das Ladestatus, Energiefluss und Ladeplan anzeigt sowie den Lademodus und das Ladelimit einstellt
- [BraweProg2/evcc-Charge-Report-Generator](https://github.com/BraweProg2/evcc-Charge-Report-Generator): Ein kleines Desktop-Programm, das einen Export der Ladevorgänge aus evcc (.xlsx, .csv oder .json) einliest, dich Abrechnungsmonat, Fahrer, Ladepunkt, Kennung, Fahrzeug und Strompreis auswählen lässt und einen ein- oder mehrseitigen PDF-Bericht im A4-Format mit den Ladevorgängen erstellt.
- [marcklingen/evcc-optimizer-plan-view](https://github.com/marcklingen/evcc-optimizer-plan-view): archiviert die Pläne des evcc-Optimizers und vergleicht einen gespeicherten Plan mit den PV-, Batterie-, Lade-, Netz- und Preiswerten, die evcc aufgezeichnet hat

## Automatisierungen und Steuerung {#automations}

- [ohAnd/EOS_connect](https://github.com/ohAnd/EOS_connect): verbindet den Energieoptimierer EOS mit evcc und zeigt die Ergebnisse auf einer eigenen Weboberfläche
- [mafeko/ladegast](https://github.com/mafeko/ladegast): Lass Gäste mit einem persönlichen Link und einer PIN an deiner Wallbox laden. Sie wechseln den Lademodus und sehen ihre eigenen Ladevorgänge und Kosten, deine evcc-Instanz bleibt dabei privat.
- [mobilewhatelse/viertelstunden-waechter](https://github.com/mobilewhatelse/viertelstunden-waechter): Home-Assistant-Integration, die den höchsten Viertelstunden-Netzbezug für leistungsbasierte Netztarife unter einem Limit hält. Sie setzt nur eine Obergrenze am Ladepunkt, sodass deine evcc-Instanz darunter weiter regelt.
- [jmerhar/evcc-smart-limit](https://github.com/jmerhar/evcc-smart-limit): setzt das Preislimit des Ladepunkts auf den Preis der günstigsten Stunden aus der vergangenen Woche und der Prognose, abgestimmt auf die Energie, die das Auto noch braucht. Gedacht für unregelmäßig geladene Autos ohne Ladeplan oder Abfahrtszeit.

Fehlt ein Projekt?
[Bearbeite diese Seite](https://github.com/evcc-io/docs/edit/main/src/content/docs/en/smarthome/awesome.md), um es zu ergänzen.
