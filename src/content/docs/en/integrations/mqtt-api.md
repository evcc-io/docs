---
title: "MQTT API"
description: "Lists all MQTT topics evcc publishes about your site, charging points, vehicles and home battery, and the topics you can write to change modes, limits or charging plans."
sidebar:
  order: 2
---

The [API State](/en/reference/state) is also published via MQTT.
Every field becomes its own topic, nested objects and lists are converted into individual sub-topics (index starts at `1`).

## Read-Only Topics

### Site

- `evcc/site/siteTitle`: site title
- `evcc/site/currency`: configured currency
- `evcc/site/homePower`: current home consumption (W)
- `evcc/site/pvPower`: current solar production (W)
- `evcc/site/grid/power`: current grid power (W, positive = import)
- `evcc/site/battery/power`: battery power (W, positive = discharge)
- `evcc/site/battery/soc`: battery charge level (%)
- `evcc/site/battery/price`: price of the energy stored in the battery (per kWh)
- `evcc/site/battery/co2`: CO₂ of the energy stored in the battery (g/kWh)
- `evcc/site/battery/pvShare`: solar share of the energy stored in the battery (0–1)
- `evcc/site/autarkyHome`: self-sufficiency of home consumption (0–1), solar energy directly or via the battery, grid energy from the battery counts as import
- `evcc/site/autarkyLoadpoints`: self-sufficiency of charging point consumption (0–1), calculated the same way
- `evcc/site/tariffGrid`: current grid tariff
- `evcc/site/tariffFeedIn`: current grid export tariff
- `evcc/site/tariffCo2`: current CO₂ intensity
- `evcc/site/tariffPriceHome`: current price of home consumption (per kWh), solar at the feed-in price, battery at the price of its stored energy
- `evcc/site/tariffCo2Home`: current CO₂ of home consumption (g/kWh)
- `evcc/site/tariffPriceLoadpoints`: current price of charging (per kWh), calculated the same way
- `evcc/site/tariffCo2Loadpoints`: current CO₂ of charging (g/kWh)
- `evcc/site/batteryGridChargeActive`: battery grid charging active (true/false)

### Charging Points

All charging point IDs begin at `1`.

- `evcc/loadpoints`: number of available charging points
- `evcc/loadpoints/<id>/title`: charging point title
- `evcc/loadpoints/<id>/connected`: vehicle connected (true/false)
- `evcc/loadpoints/<id>/charging`: currently charging (true/false)
- `evcc/loadpoints/<id>/enabled`: charging point enabled (true/false)
- `evcc/loadpoints/<id>/mode`: charge mode (`off`, `smart`, `now`)
- `evcc/loadpoints/<id>/alwaysCharge`: always charge option (`off`, `on`, `once`)
- `evcc/loadpoints/<id>/chargePower`: current charge power (W)
- `evcc/loadpoints/<id>/chargedEnergy`: energy charged in session (Wh)
- `evcc/loadpoints/<id>/chargeDuration`: charge duration (ns)
- `evcc/loadpoints/<id>/chargeRemainingDuration`: remaining charge duration (ns)
- `evcc/loadpoints/<id>/chargeRemainingEnergy`: remaining energy (Wh)
- `evcc/loadpoints/<id>/chargeTotalImport`: charge meter total (Wh)
- `evcc/loadpoints/<id>/vehicleName`: vehicle identifier
- `evcc/loadpoints/<id>/vehicleTitle`: vehicle display name
- `evcc/loadpoints/<id>/vehicleSoc`: vehicle charge level (%)
- `evcc/loadpoints/<id>/vehicleRange`: vehicle range (km)
- `evcc/loadpoints/<id>/phasesActive`: active phases
- `evcc/loadpoints/<id>/planActive`: charging plan currently active (true/false)
- `evcc/loadpoints/<id>/sessionEnergy`: session energy (Wh)
- `evcc/loadpoints/<id>/sessionSolarPercentage`: self-produced energy share of session (%)
- `evcc/loadpoints/<id>/smartCostActive`: smart cost currently active (true/false)
- `evcc/loadpoints/<id>/effectivePriority`: effective priority

:::caution[More Topics]
This list is incomplete.
For all available topics, use [MQTT Explorer](https://mqtt-explorer.com/).
:::

## Writable Topics

To change writable topics, append `/set` to the topic and send the new value.

```bash
mosquitto_pub -t "evcc/loadpoints/1/phasesConfigured/set" -m "3"
```

Times are in UTC using the format `yyyy-mm-ddThh:mm:ssZ`, e.g. `2023-03-05T07:00:00Z` (= 5 March 2023, 8:00 CET).

The following strings are recognised as empty values: `nil`, `null`, `none`, `-`.
Use these to reset previously set thresholds:

```bash
mosquitto_pub -t "evcc/site/batteryGridChargeLimit/set" -m "none"
```

### Site

- `evcc/site/prioritySoc`: battery priority charge level
- `evcc/site/bufferSoc`: battery buffer charge level
- `evcc/site/bufferStartSoc`: battery buffer start charge level
- `evcc/site/residualPower`: grid residual power
- `evcc/site/batteryGridChargeLimit`: price limit for battery grid charging
- `evcc/site/batteryDischargeControl`: enable/disable battery discharge control (true/false)
- `evcc/site/batteryMode`: external battery mode (`normal`, `holddischarge`, `charge`, `holdcharge`, `discharge`) — directly controls all controllable batteries, overrules other evcc modes, resets after 60 s
- `evcc/site/smartCostLimit`: smart cost limit for all charging points
- `evcc/site/smartFeedInPriorityLimit`: feed-in priority limit for all charging points

### Charging Points

- `evcc/loadpoints/<id>/mode`: charge mode (`off`, `smart`, `now`)
- `evcc/loadpoints/<id>/alwaysCharge`: always charge option (`off`, `on`, `once`) — only in smart mode
- `evcc/loadpoints/<id>/minSoc`: minimum charge level
- `evcc/loadpoints/<id>/limitSoc`: limit charge level in % — only applicable for online vehicles
- `evcc/loadpoints/<id>/limitEnergy`: limit energy in kWh — only applicable for offline vehicles
- `evcc/loadpoints/<id>/planEnergy`: charging plan energy (JSON payload: `{"value": 50, "time": "2023-03-05T07:00:00Z"}`)
- `evcc/loadpoints/<id>/phasesConfigured`: configured phases
- `evcc/loadpoints/<id>/minCurrent`: minimum charge current
- `evcc/loadpoints/<id>/maxCurrent`: maximum charge current
- `evcc/loadpoints/<id>/solarShare`: solar share of the minimum charging power (0 to 1)
- `evcc/loadpoints/<id>/enableThreshold`: enable threshold
- `evcc/loadpoints/<id>/enableDelay`: enable delay (s)
- `evcc/loadpoints/<id>/disableThreshold`: disable threshold
- `evcc/loadpoints/<id>/disableDelay`: disable delay (s)
- `evcc/loadpoints/<id>/batteryboost`: battery boost enabled (1/0)
- `evcc/loadpoints/<id>/batteryBoostLimit`: battery boost charge level limit
- `evcc/loadpoints/<id>/priority`: priority value
- `evcc/loadpoints/<id>/smartCostLimit`: smart cost limit
- `evcc/loadpoints/<id>/smartFeedInPriorityLimit`: feed-in priority limit
- `evcc/loadpoints/<id>/planStrategy`: charging plan strategy (JSON)
- `evcc/loadpoints/<id>/vehicle`: set vehicle by name

### Vehicles

For vehicle names see `evcc/vehicles`.

- `evcc/vehicles/<name>/minSoc`: minimum charge level in %
- `evcc/vehicles/<name>/limitSoc`: limit charge level in %
- `evcc/vehicles/<name>/planSoc`: charging plan charge level (JSON payload: `{"value": 50, "time": "2023-03-05T07:00:00Z"}`)
- `evcc/vehicles/<name>/planStrategy`: charging plan strategy (JSON)
