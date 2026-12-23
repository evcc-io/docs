---
title: "circuits"
description: "How to define load management circuits in evcc.yaml with current and power limits, nesting, meters and dynamic limits, and how to assign charging points."
sidebar:
  order: 8
---

`circuits` is a list of circuits for load management.
Each circuit limits the current, the power or both for the charging points and heaters assigned to it.
For background and the setup in the UI, see [Load Management](/en/features/loadmanagement).

**For example**:

```yaml
circuits:
  - name: main
    title: Grid connection
    maxCurrent: 63
    maxPower: 30000
    meter: grid
  - name: garage
    title: Garage
    maxCurrent: 25
    parent: main

loadpoints:
  - title: Wallbox left
    charger: wallbox_left
    circuit: garage
  - title: Wallbox right
    charger: wallbox_right
    circuit: garage
  - title: Heat pump
    charger: heatpump
    circuit: main
```

Circuits from `evcc.yaml` are shown in the UI but cannot be edited there.
Circuits from `evcc.yaml` and circuits created in the UI cannot be combined.

---

## Required Parameters

### `name`

Unique name of the circuit.
Other circuits reference it via [`parent`](#parent), charging points via [`circuit`](/en/reference/configuration/loadpoints#circuit).

**For example**:

```yaml
name: main
```

---

## Optional Parameters

### `title`

Name of the circuit in the UI.
Without a title, the `name` is shown.

**For example**:

```yaml
title: Grid connection
```

---

### `maxCurrent` {#maxcurrent}

Maximum current per phase in A.
A value of `0` means no limit, the same as leaving the setting out.

**For example**:

```yaml
maxCurrent: 63
```

---

### `maxPower` {#maxpower}

Maximum total power in W.
A value of `0` means no limit, the same as leaving the setting out.
`maxCurrent` and `maxPower` are monitored independently of each other.

**For example**:

```yaml
maxPower: 30000
```

---

### `parent`

Name of the circuit one level above.
Exactly one circuit has no `parent`.
This is the root circuit.

**For example**:

```yaml
parent: main
```

---

### `meter`

Reference to a [meter](/en/reference/configuration/meters#name) that measures the whole circuit.
Without a meter, the load is the sum of the assigned charging points, heaters and sub-circuits.
A meter on a circuit with `maxCurrent` must provide the currents per phase.

**For example**:

```yaml
meter: grid
```

---

### `getMaxCurrent` {#getmaxcurrent}

[Plugin](/en/reference/plugins) that provides the maximum current in A.
The value replaces `maxCurrent`.
If the plugin returns an error, `maxCurrent` applies, so it should always be set as well.
A value of `0` means no limit.

**For example**:

```yaml
getMaxCurrent:
  source: mqtt
  topic: ext/maxcurrent
  timeout: 5m
```

---

### `getMaxPower` {#getmaxpower}

[Plugin](/en/reference/plugins) that provides the maximum power in W.
The value replaces `maxPower`.
If the plugin returns an error, `maxPower` applies, so it should always be set as well.
A value of `0` means no limit.

**For example**:

```yaml
getMaxPower:
  source: mqtt
  topic: ext/maxpower
  timeout: 5m
```

---

### `timeout`

Maximum age of the meter values.
If the meter delivers no values for longer, the circuit is treated as overloaded.

**Default value:** `1m`

**For example**:

```yaml
timeout: 2m
```
