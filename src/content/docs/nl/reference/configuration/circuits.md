---
title: "circuits"
description: "In evcc.yaml configureert u (onderliggende) circuits voor belastingsbeheer met vaste of dynamische stroom- en vermogenslimieten, meters en toegewezen laadpunten."
sidebar:
  order: 8
translatedFrom: "0e22a2d1a99f"
---

`circuits` is een lijst met circuits voor belastingsbeheer.
Elk circuit begrenst de stroom, het vermogen of beide voor de laadpunten en verwarmers die eraan zijn toegewezen.
Zie [Load management](/nl/features/loadmanagement) voor achtergrondinformatie en de configuratie in de gebruikersinterface.

**Bijvoorbeeld**:

```yaml
circuits:
  - name: main
    title: Netaansluiting
    maxCurrent: 63
    maxPower: 30000
    meter: grid
  - name: garage
    title: Garage
    maxCurrent: 25
    parent: main

loadpoints:
  - title: Wallbox links
    charger: wallbox_left
    circuit: garage
  - title: Wallbox rechts
    charger: wallbox_right
    circuit: garage
  - title: Warmtepomp
    charger: heatpump
    circuit: main
```

Circuits uit `evcc.yaml` zijn zichtbaar in de gebruikersinterface, maar kunnen daar niet worden bewerkt.
Circuits uit `evcc.yaml` kunnen niet worden gecombineerd met circuits die in de gebruikersinterface zijn aangemaakt.

---

## Verplichte parameters

### `name`

Unieke naam van het circuit.
Andere circuits verwijzen ernaar via [`parent`](#parent), laadpunten via [`circuit`](/nl/reference/configuration/loadpoints#circuit).

**Bijvoorbeeld**:

```yaml
name: main
```

---

## Optionele parameters

### `title`

Naam van het circuit in de gebruikersinterface.
Zonder titel wordt de waarde van `name` getoond.

**Bijvoorbeeld**:

```yaml
title: Netaansluiting
```

---

### `maxCurrent` {#maxcurrent}

Maximale stroom per fase in A.
Een waarde van `0` betekent dat er geen limiet geldt, net als wanneer u de instelling weglaat.

**Bijvoorbeeld**:

```yaml
maxCurrent: 63
```

---

### `maxPower` {#maxpower}

Maximaal totaal vermogen in W.
Een waarde van `0` betekent dat er geen limiet geldt, net als wanneer u de instelling weglaat.
`maxCurrent` en `maxPower` worden onafhankelijk van elkaar bewaakt.

**Bijvoorbeeld**:

```yaml
maxPower: 30000
```

---

### `parent`

Naam van het circuit op het eerstvolgende hogere niveau.
Precies één circuit heeft geen `parent`.
Dit is het hoofdcircuit.

**Bijvoorbeeld**:

```yaml
parent: main
```

---

### `meter`

Verwijzing naar een [meter](/nl/reference/configuration/meters#name) die het hele circuit meet.
Zonder meter is de belasting de som van de belastingen van de toegewezen laadpunten, verwarmers en onderliggende circuits.
Een meter in een circuit met `maxCurrent` moet de stroom per fase doorgeven.

**Bijvoorbeeld**:

```yaml
meter: grid
```

---

### `getMaxCurrent` {#getmaxcurrent}

[Plugin](/nl/reference/plugins) die de maximale stroom in A levert.
De waarde vervangt `maxCurrent`.
Als de plugin een fout teruggeeft, geldt `maxCurrent`, dus is het raadzaam om ook die waarde altijd in te stellen.
Een waarde van `0` betekent dat er geen limiet geldt.

**Bijvoorbeeld**:

```yaml
getMaxCurrent:
  source: mqtt
  topic: ext/maxcurrent
  timeout: 5m
```

---

### `getMaxPower` {#getmaxpower}

[Plugin](/nl/reference/plugins) die het maximale vermogen in W levert.
De waarde vervangt `maxPower`.
Als de plugin een fout teruggeeft, geldt `maxPower`, dus is het raadzaam om ook die waarde altijd in te stellen.
Een waarde van `0` betekent dat er geen limiet geldt.

**Bijvoorbeeld**:

```yaml
getMaxPower:
  source: mqtt
  topic: ext/maxpower
  timeout: 5m
```

---

### `timeout`

Maximale ouderdom van de meetwaarden.
Als de meter langer dan deze tijd geen waarden doorgeeft, wordt het circuit als overbelast beschouwd.

**Standaardwaarde:** `1m`

**Bijvoorbeeld**:

```yaml
timeout: 2m
```
