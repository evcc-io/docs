---
title: "tariffs"
description: "How to configure grid import, grid export, CO₂ and solar forecast tariffs in evcc.yaml for savings statistics, smart charging plans and time-based grid fees."
sidebar:
  order: 12
---

You can specify your energy tariff and, if applicable, your grid export tariff.
evcc uses these values for a rough [savings calculation](/en/faq#statistical-data) that is displayed in the web UI.
This data is also used by the [planner](/en/features/plans) for price and CO₂-optimised charging.

**Structure**

```yaml
tariffs:
  grid:
    type: ...
  feedin:
    type: ...
  co2:
    type: ...
  solar:
    type: ...
  temperature:
    type: ...
```

**For example: Constant Energy Price**

```yaml
tariffs:
  currency: EUR # (default EUR)
  grid:
    # static grid price
    type: fixed
    price: 0.294 # [currency]/kWh

  feedin:
    # rate for feeding excess (pv) energy to the grid
    type: fixed
    price: 0.08 # [currency]/kWh
```

More examples and a list of available providers can be found in the section [Tariffs](/en/tariffs).

## Time-Based Grid Fees {#charges-zones}

Use `charges` to add a fixed fee per kWh to every price value.
If your grid operator bills time-dependent grid fees (e.g. time-variable network charges according to § 14a EnWG in Germany), use `chargesZones` to override the default `charges` for specific periods.
This works with any grid tariff, no matter if it uses a provider template, a `fixed` price or a `custom` source.

Each zone has the following fields:

| Field     | Required | Description                                               |
| --------- | -------- | --------------------------------------------------------- |
| `charges` | yes      | Fee per kWh in this zone. Replaces the default `charges`. |
| `months`  | no       | e.g. `Nov-Mar` or `Jun`. Empty means all year.            |
| `days`    | no       | e.g. `Mon-Fri` or `Sat,Sun`. Empty means every day.       |
| `hours`   | no       | e.g. `17-20` or `15:30-21`. Empty means all day.          |

**Example**:

```yaml
tariffs:
  grid:
    type: template
    template: tibber
    token: "..."
    charges: 0.0941 # default grid fee per kWh
    chargesZones:
      - months: Nov-Mar
        days: Mon-Fri
        hours: 17-20
        charges: 0.1838 # peak
      - hours: 0-6
        charges: 0.0299 # low
```

If no zone matches, the default `charges` applies.
If zones overlap, the last matching zone wins.
When a `formula` is configured, the `charges` variable contains the zone value of the respective time slot.

A `fixed` tariff with `chargesZones` is treated like a dynamic tariff: the planner prefers cheap periods and the price chart is shown.

Zone times use the local time of your evcc instance and include the start but not the end: `15-20` covers 15:00 to 19:59.
If evcc runs in a container, set the time zone (e.g. `TZ=Europe/Berlin`), otherwise the zones are shifted.

### Tibber {#charges-zones-tibber}

Without `charges`, `chargesZones`, `tax` or `formula`, evcc uses the total price reported by Tibber.
In Germany, this total contains the spot price plus a fixed part: the standard grid fee, levies, concession fee, electricity tax, Tibber's procurement fee and VAT.
It does not reflect time-variable grid fees according to § 14a EnWG (module 3), even if they appear in the Tibber app.

As soon as one of these four fields is set, evcc calculates the price from the _energy_ value instead.
In Germany, this is the net spot price only.
All other price components then have to be part of your configuration, otherwise the prices are far too low.

You can derive the missing values from the Tibber API (`priceInfo` with `total`, `energy` and `tax` per time slot):

1. Check whether _energy_ includes VAT. Compare `total - energy` in two time slots with different spot prices. If the difference grows by about 19% of the price difference, _energy_ is net and you need `tax: 0.19`.
2. Calculate the fixed part: `tax - 0.19 * energy`. This value is the same in every time slot.
3. Subtract the standard grid fee (gross) from the fixed part and divide by 1.19. The result is the net value of all other components.
4. Take the net grid fees for each zone from your grid operator's price sheet and add the value from step 3.

**Example** (Westnetz 2026, net values):

```yaml
tariffs:
  grid:
    type: template
    template: tibber
    token: "..."
    tax: 0.19
    charges: 0.1766 # standard grid fee 0.0953 + other components 0.0813
    chargesZones:
      - hours: 0-7
        charges: 0.0908 # low: 0.0095 + 0.0813
      - hours: 15-20
        charges: 0.2378 # peak: 0.1565 + 0.0813
```

Outside the zones, evcc should now show exactly the Tibber total price.
Inside the zones, it should match the price in the Tibber app.
Grid fees, levies and taxes change at least once a year, so check the values after each change.

## Feature Flags

For custom tariffs (`type: custom`) you can influence behaviour via `features`:

| Feature   | Description                                                                                    |
| --------- | ---------------------------------------------------------------------------------------------- |
| average   | Smooths fine-grained price slots (e.g. 15-minute values) into hourly averages.                 |
| cacheable | Persists fetched values. Used as fallback after a restart or provider outage (up to 24 hours). |

**Example**:

```yaml
tariffs:
  grid:
    type: custom
    features:
      - cacheable
    # ... additional attributes
```
