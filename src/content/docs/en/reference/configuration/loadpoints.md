---
title: "loadpoints"
description: "How to set up charging points in evcc.yaml: link a charger, meter and vehicle, pick the default mode and fine-tune vehicle polling, thresholds and phases."
sidebar:
  order: 3
---

`loadpoints` (charging points) is a list of charging points that combines a charger, vehicles, and, if necessary, a meter with additional optional parameters for each charging point. A minimal configuration requires a charger.

**For example**:

```yaml
loadpoints:
  - title: Garage # display name for UI
    charger: charger # charger reference
    vehicle: audi # reference to standard vehicle
    mode: smart # charge mode (off, smart, now)
```

References always correspond to the values of the `name` parameter (e.g., `charger`) in the respective device configuration.

Now, let's explain all possible parameters.

---

## Required Parameters

### `title`

A description of the charging point, displayed in the user interface (UI).

**For example**:

```yaml
title: Garage
```

---

### `charger`

Reference to a `charger` configuration.

**For example**:

```yaml
charger: charger
```

Where the value `charger` corresponds to the value of the `name` parameter in the [charger definition](/en/reference/configuration/chargers#name).

---

## Optional Parameters

### `meter`

Reference to a `meter` (current meter) configuration.

This entry is only needed if the used charger doesn't perform its own current measurement or if the measurement values cannot be read from the charger by evcc. However, even in this case, this entry is optional, because evcc assumes that the set maximum current will also be used for charging.

**For example**:

```yaml
meter: charge
```

Where the value `charge` corresponds to the value of the `name` parameter in the [current meter definition](/en/reference/configuration/meters#name).

---

### `tempSensor` {#tempsensor}

Reference to a `tempsensors` entry, for heaters only.
Adds a temperature reading or replaces the temperature reported by the heating device (see [Supported temperature sensors](/en/heating#temperature-sensors)).

**Example**:

```yaml
tempSensor: tank_temp
```

Set `tempSensor` to the `name` of a sensor defined under `tempsensors:` (see [User-defined temperature sensor](/en/user-defined-devices#tempsensor)).

---

### `vehicle`

`vehicle`: Reference to a `vehicle` configuration that is assigned as the default vehicle to the charging point.

When a vehicle is plugged into the charger, it is assumed that this vehicle is connected. Automatic vehicle detection is bypassed. If a different vehicle is connected (e.g., guest vehicle), this can be manually assigned later.

**For example**:

```yaml
vehicle: renault
```

Where the value `renault` corresponds to the value of the `name` parameter in the [vehicle definition](/en/reference/configuration/vehicles#name).

---

### `mode`

evcc remembers the last used charging mode.
With the `mode` parameter, you can specify the charging mode that should be used after the vehicle is disconnected.

**Possible values**:

- `off`: Charging is stopped, even if a vehicle is connected to the charger.
- `smart`: Charge using solar surplus, cheap hours of a dynamic tariff and charging plans. Pause if no cheap energy is available.
- `now`: Start charging immediately at the maximum possible power.

**Default value:** `smart`

The deprecated values `pv` and `minpv` are still accepted when writing:
`pv` activates `smart` and turns [Always charge](/en/features/modes#always-charge) off, `minpv` activates `smart` and turns Always charge on.

:::caution[Breaking change]
State and API reads (`/api/state`, websocket, MQTT) report `smart` instead of `pv`; `minpv` no longer appears on the read path.
External automations that compare against `pv` or `minpv` when reading need updating.
Integrations can detect the new mode schema via the presence of `loadpoints[].alwaysCharge` in `/api/state`.
:::

:::note
In general, an EV requires a minimum of 1.4 kW power per phase for charging. With chargers and vehicles that communicate via the ISO15118 standard, a total of at least 1.4 kW power is needed regardless of the number of phases used for charging.
:::

**For example**:

```yaml
mode: smart
```

---

### `soc`

Defines the default settings for handling the charge level of a connected vehicle.

**For example**:

```yaml
soc:
  poll:
    mode: charging
    interval: 60m
  estimate: true
```

#### `poll`

Defines how vehicle APIs are used to retrieve real-time information about the vehicle.

If the charger has the `features` flag `integrateddevice` configured, the data is retrieved continuously.
In this case no `poll` settings are needed, and any that are set are ignored.

:::caution
Changing the default settings is **NOT** recommended, as it could lead to the vehicle's battery draining or the vehicle manufacturer actively preventing charging control via evcc. **Use at your own risk**.
:::

#### `poll.mode`

Defines under what conditions the vehicle data is retrieved.

**Possible values**:

- `charging`: Update data **ONLY** during a charging session (recommended default).
- `connected`: Update data when the vehicle is connected to the charger (not just when charging); the `interval` parameter defines the frequency.
- `always`: Update data always, even when the vehicle is not connected to the charger; the [`interval`](#pollinterval) parameter defines the frequency (only supported for one vehicle per charging point).

**Default value:** `charging`

**For example**:

```yaml
mode: charging
```

#### `poll.interval`

Defines how often the vehicle is queried for data when it is **NOT** charging.

**Default value:** `60m`

**For example**:

```yaml
interval: 60m
```

#### `estimate`

Estimate the current charge level from the measured charging energy (extrapolation) between the vehicle queries set by `interval`.

**Possible values**:

- `true`: evcc extrapolates the charge level values between vehicle data queries (recommended).
- `false`: evcc only uses the charge level values returned by the vehicle.

**Default value:** `true`

**For example**:

```yaml
estimate: false # No extrapolation
```

---

### `enable`

Defines the behaviour of starting charging on solar surplus in smart mode. Additionally, it defines the behaviour during automatic phase switching from 1p to 3p.

:::note
To allow a share of grid power, use the **Solar Share** slider in the charging point settings instead (see [Not enough surplus?](/en/features/solar-charging#not-enough-surplus)).
The slider is disabled as long as an `enable` or `disable` threshold is set.
:::

**For example**:

```yaml
enable:
  threshold: 0
  delay: 1m
```

#### `threshold`

Defines the power threshold at the grid connection point in watts (W).

**Possible values**: A positive value for grid import, a negative value for grid export. When set to `0`, export must reach the minimum charging power.

**Default value:** `0`

**For example**:

```yaml
threshold: 0
```

:::note
If a residual power offset for the desired operating point of the surplus regulation is defined for the evcc site using the `residualPower` parameter, this value must be considered when setting the `threshold` value.

For example, if `residualPower` is set to 200 (the evcc control sets the desired operating point to 200W grid export), then setting an `enable` `threshold` value of 100 doesn't mean that charging will start at 100W grid import. Instead, the remaining grid export power will be reduced by 100W, starting the charging at 100W grid export.

To start charging at 100W grid import in this case, the `threshold` value should be set to 300.
:::

#### `delay`

Defines how long the `threshold` must be met.

**Default value:** `1m`

**For example**:

```yaml
delay: 1m
```

---

### `disable`

Defines the behaviour of stopping charging on solar surplus in smart mode. Additionally, it defines the behaviour during automatic phase switching from 3p to 1p.

**For example**:

```yaml
disable:
  threshold: 200 # maximum import power (W)
  delay: 10m
```

#### `threshold`

Defines the power threshold at the grid connection point in watts (W).

**Possible values**: A positive value for grid import. When set to `0`, charging stops once surplus no longer covers the minimum charging power.

**Default value:** `0`

**For example**:

```yaml
threshold: 200 # Maximum grid consumption of 200W is allowed
```

:::note
If a residual power offset for the desired operating point of the surplus regulation is defined for the evcc site using the `residualPower` parameter, this value must be considered when setting the `threshold` value. Refer to the example in the [`enable`](#enable) `threshold` info.
:::

:::caution
Negative values have no effect: while surplus is available evcc keeps charging and never checks the threshold.
:::

#### `delay`

Defines how long the `threshold` must be met.

**Default value:** `3m`

**For example**:

```yaml
delay: 10m
```

---

### `phases`

:::note[deprecated in yaml]
This value can now be set in the charging point settings dialog.
:::

**charger without automatic phase switching**:

Defines the number of phases with which the charger is connected.

This parameter does not change the physical connection of the charger but is used to determine the minimum starting power for charging on solar surplus (in combination with `minCurrent`).

Recently, the incoming voltages are evaluated if the charger's meter provides them. Based on the voltages, the `phases` value is automatically changed via API. In cases where the charger is set to 1p or 3p using a switch, manual changes to the `phases` value are no longer necessary.

In cases where 1p/3p charging is realised using the corresponding charging cable rather than a switch, this "automatic" behaviour causes problems. In this case, the `phases` value must be adjusted in the `vehicle` accordingly. Since this value cannot be changed via API, the following workaround can be used:

Configure the vehicle twice: once with `phases: 1` and once with `phases: 3`. Depending on the desired charging mode, select the appropriate vehicle in the UI.

If a known vehicle is connected, the lower value between `vehicle: phases` and `loadpoint: phases` is used for calculation. For unknown vehicles, only `loadpoint: phases` is considered.

While the vehicle is charging and the charger or charging meter provide phase currents, the actual number of phases is detected, and (as long as the vehicle remains connected) this is used for further calculations of the actual switching thresholds. This only works for three-phase charging points.

**Default value:** `3`

**Possible values:** `1|3`

**For example**:

```yaml
phases: 1
```

**charger with automatic phase switching**:

The value controls whether the automatic phase switching is enabled or disabled.

`phases: 0` = Automatic switching enabled

`phases: 1 or 3` = Automatic switching disabled, and the set value is fixed

**Default value:** `3`

**Possible values:** `0|1|3`

**For example**:

```yaml
phases: 0
```

:::note
If the charging point is not assigned a charger but one of the supported controllable sockets (AVM FritzDECT, Shelly, Tasmota, TP-Link, etc.), `phases` must be set to **1** to ensure proper charging control.
:::

---

### `circuit`

Reference to a [circuit](/en/reference/configuration/circuits#name) for [load management](/en/features/loadmanagement).
The limits of this circuit and of all circuits above it apply to the charging point.

**For example**:

```yaml
circuit: garage
```

---

### `priority`

During charging, this parameter prioritises charging points with each other.

The prioritised charging point is given the charging power of other non-prioritised charging points or those with lower priority. When a prioritised charging point accesses this power, it might lead to short-term grid import until the regulation stabilises.

Higher values indicate higher priority. Charging points without an entry have `priority: 0`.

When multiple charging points are present, this parameter doesn't influence the order in which the charging sessions are started. However, if a lower-priority charging point is charging, a higher-priority one might be switched on if it is given access to the unused charging power.

This prioritisation works in `smart` mode. With [Always charge](/en/features/modes#always-charge) active, charging is not interrupted, only reduced to the minimum.

:::note
If a vehicle has a priority defined, it overrides the priority of the charging point it is connected to.
:::

**Default value:** `0`

**For example**:

```yaml
priority: 2
```

---
