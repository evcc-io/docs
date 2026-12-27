---
title: "More Awesome Projects"
description: "Community projects built on evcc, from Grafana dashboards and E-Ink displays to automations that tune price limits and grid peaks."
---

The evcc community is a creative bunch.
Whether it's a dashboard, an LED ring, or a menu bar app: here you'll find awesome projects that make evcc even better.
All of them are developed independently by their authors and are not part of evcc.

## Displays, Dashboards & Apps {#displays}

- [ha-puzzles/evcc-grafana-dashboards](https://github.com/ha-puzzles/evcc-grafana-dashboards): Grafana dashboards for visualising charging sessions and energy data
- [mkshb/hass-evcc-card](https://github.com/mkshb/hass-evcc-card): Lovelace card that shows the evcc overview in Home Assistant dashboards
- [powelllens/evcc_eink_monitor](https://github.com/powelllens/evcc_eink_monitor): E-Ink display that shows the current evcc status
- [maschiach/evcc_power_ring](https://github.com/maschiach/evcc_power_ring): LED ring that visualises the current evcc status
- [fabiofdsantos/EVCCStatusBar](https://github.com/fabiofdsantos/EVCCStatusBar): macOS menu bar app with live energy overview and charging status
- [tobymarks/evcc-garage-display](https://github.com/tobymarks/evcc-garage-display): touch display next to the wallbox (ESP32-4848S040C) that shows charging power and solar share and switches charging modes – installable straight from the browser
- [flushbug/wallbox-knob-display](https://github.com/flushbug/wallbox-knob-display): round knob display next to the wallbox (ESP32-C3) that shows solar and charging power, battery levels and active phases and switches charging modes – runs as an ESPHome package for Home Assistant or as standalone firmware that talks to evcc directly
- [andig/evcc-knob](https://github.com/andig/evcc-knob): remote for the M5Stack Dial that shows charging state, energy flow and charging plan, sets mode and charge limit with the rotary ring and assigns vehicles by RFID tag
- [mheckner/evcc-knob-display](https://github.com/mheckner/evcc-knob-display): round display with a rotary ring (ESP32-S3, Waveshare 1.8" or Elecrow 2.1") that shows charging state, energy flow and charging plan and sets mode and charge limit, with a design based on evcc-knob
- [BraweProg2/evcc-Charge-Report-Generator](https://github.com/BraweProg2/evcc-Charge-Report-Generator): A small desktop utility that reads an evcc charge-session export (.xlsx, .csv or .json), lets you pick the billing month, driver, charge point, identifier, vehicle and electricity price, and writes a one- or multi-page A4 PDF report with the charge sessions.
- [marcklingen/evcc-optimizer-plan-view](https://github.com/marcklingen/evcc-optimizer-plan-view): archives evcc optimizer plans and compares a saved plan with the solar, battery, charging, grid, and price values evcc recorded

## Automations & Control {#automations}

- [ohAnd/EOS_connect](https://github.com/ohAnd/EOS_connect): connects the EOS energy optimiser with evcc and shows the results on its own web page
- [mafeko/ladegast](https://github.com/mafeko/ladegast): Let guests charge at your wallbox with a personal link and PIN. They switch charge mode and see their own sessions and costs, evcc stays private.
- [mobilewhatelse/viertelstunden-waechter](https://github.com/mobilewhatelse/viertelstunden-waechter): Home Assistant integration that keeps the highest quarter-hour grid import below a limit for power-based grid tariffs – it only sets a ceiling on the loadpoint, so your evcc instance keeps regulating below it
- [jmerhar/evcc-smart-limit](https://github.com/jmerhar/evcc-smart-limit): sets the charging point's smart cost limit to the price of the cheapest hours of the past week plus the forecast, sized to the energy the car still needs – for cars charged irregularly, without a plan or departure time

Missing a project?
[Edit this page](https://github.com/evcc-io/docs/edit/main/src/content/docs/en/smarthome/awesome.md) to add it.
