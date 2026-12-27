---
title: "circuits"
description: "In `evcc.yaml` definierst du verschachtelbare Stromkreise fürs Lastmanagement, setzt Strom- und Leistungslimits auch dynamisch und ordnest Zähler und Ladepunkte zu."
sidebar:
  order: 8
translatedFrom: "0e22a2d1a99f"
---

`circuits` ist eine Liste von Stromkreisen für das Lastmanagement.
Jeder Stromkreis begrenzt den Strom, die Leistung oder beides für die ihm zugeordneten Ladepunkte und Heizungen.
Hintergrundinformationen und eine Anleitung zur Einrichtung in der Benutzeroberfläche findest du unter [Lastmanagement](/de/features/loadmanagement).

**Beispiel**:

```yaml
circuits:
  - name: haupt
    title: Netzanschluss
    maxCurrent: 63
    maxPower: 30000
    meter: netz
  - name: garage
    title: Garage
    maxCurrent: 25
    parent: haupt

loadpoints:
  - title: Wallbox links
    charger: wallbox_links
    circuit: garage
  - title: Wallbox rechts
    charger: wallbox_rechts
    circuit: garage
  - title: Wärmepumpe
    charger: waermepumpe
    circuit: haupt
```

Stromkreise aus `evcc.yaml` werden in der Benutzeroberfläche angezeigt, lassen sich dort aber nicht bearbeiten.
Stromkreise aus `evcc.yaml` lassen sich nicht mit Stromkreisen kombinieren, die in der Benutzeroberfläche angelegt wurden.

---

## Pflichtparameter

### `name`

Eindeutiger Name des Stromkreises.
Andere Stromkreise verweisen über [`parent`](#parent) darauf, Ladepunkte über [`circuit`](/de/reference/configuration/loadpoints#circuit).

**Beispiel**:

```yaml
name: haupt
```

---

## Optionale Parameter

### `title`

Name des Stromkreises in der Benutzeroberfläche.
Ohne Titel wird `name` angezeigt.

**Beispiel**:

```yaml
title: Netzanschluss
```

---

### `maxCurrent` {#maxcurrent}

Maximaler Strom pro Phase in A.
Beim Wert `0` gilt ebenso wie beim Weglassen des Parameters kein Limit.

**Beispiel**:

```yaml
maxCurrent: 63
```

---

### `maxPower` {#maxpower}

Maximale Gesamtleistung in W.
Beim Wert `0` gilt ebenso wie beim Weglassen des Parameters kein Limit.
`maxCurrent` und `maxPower` werden unabhängig voneinander überwacht.

**Beispiel**:

```yaml
maxPower: 30000
```

---

### `parent`

Name des direkt übergeordneten Stromkreises.
Bei genau einem Stromkreis ist `parent` nicht gesetzt.
Das ist der Hauptstromkreis.

**Beispiel**:

```yaml
parent: haupt
```

---

### `meter`

Verweis auf einen [Zähler](/de/reference/configuration/meters#name), der die Last des gesamten Stromkreises erfasst.
Ohne Zähler ergibt sich die Last aus der Summe der Lasten aller zugeordneten Ladepunkte, Heizungen und Unterstromkreise.
Der Zähler eines Stromkreises mit `maxCurrent` muss die Stromstärke je Phase liefern.

**Beispiel**:

```yaml
meter: netz
```

---

### `getMaxCurrent` {#getmaxcurrent}

[Plugin](/de/reference/plugins), das den maximalen Strom in A liefert.
Der gelieferte Wert ersetzt `maxCurrent`.
Wenn das Plugin einen Fehler zurückgibt, gilt `maxCurrent`, daher sollte dieser Parameter immer zusätzlich gesetzt sein.
Der Wert `0` bedeutet, dass kein Limit gilt.

**Beispiel**:

```yaml
getMaxCurrent:
  source: mqtt
  topic: ext/maxcurrent
  timeout: 5m
```

---

### `getMaxPower` {#getmaxpower}

[Plugin](/de/reference/plugins), das die maximale Leistung in W liefert.
Der gelieferte Wert ersetzt `maxPower`.
Wenn das Plugin einen Fehler zurückgibt, gilt `maxPower`, daher sollte dieser Parameter immer zusätzlich gesetzt sein.
Der Wert `0` bedeutet, dass kein Limit gilt.

**Beispiel**:

```yaml
getMaxPower:
  source: mqtt
  topic: ext/maxpower
  timeout: 5m
```

---

### `timeout`

Maximales Alter der Zählerwerte.
Liefert der Zähler länger als diese Zeit keine Werte, gilt der Stromkreis als überlastet.

**Standardwert:** `1m`

**Beispiel**:

```yaml
timeout: 2m
```
