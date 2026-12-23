---
title: "circuits"
description: "Definér kredsløb i evcc.yaml med strøm- og effektgrænser, underkredsløb, målere og dynamiske grænser, og knyt ladepunkter til dem."
sidebar:
  order: 8
translatedFrom: "0e22a2d1a99f"
---

`circuits` er en liste over kredsløb til belastningsstyring.
Hvert kredsløb begrænser strømstyrken, effekten eller begge dele for de tilknyttede ladepunkter og varmeenheder.
Se [Belastningsstyring](/da/features/loadmanagement) for baggrundsinformation og vejledning i opsætning via brugerfladen.

**Eksempel**:

```yaml
circuits:
  - name: main
    title: Elnettilslutning
    maxCurrent: 63
    maxPower: 30000
    meter: grid
  - name: garage
    title: Garage
    maxCurrent: 25
    parent: main

loadpoints:
  - title: Venstre ladeboks
    charger: wallbox_left
    circuit: garage
  - title: Højre ladeboks
    charger: wallbox_right
    circuit: garage
  - title: Varmepumpe
    charger: heatpump
    circuit: main
```

Kredsløb fra `evcc.yaml` vises i brugerfladen, men kan ikke redigeres der.
Kredsløb fra `evcc.yaml` kan ikke kombineres med kredsløb, der er oprettet i brugerfladen.

---

## Påkrævede parametre

### `name`

Kredsløbets entydige navn.
Andre kredsløb henviser til det via [`parent`](#parent), og ladepunkter henviser til det via [`circuit`](/da/reference/configuration/loadpoints#circuit).

**Eksempel**:

```yaml
name: main
```

---

## Valgfrie parametre

### `title`

Kredsløbets navn i brugerfladen.
Hvis der ikke er angivet en titel, vises `name`.

**Eksempel**:

```yaml
title: Elnettilslutning
```

---

### `maxCurrent` {#maxcurrent}

Maksimal strømstyrke pr. fase i A.
Værdien `0` betyder, at der ikke er nogen grænse, ligesom hvis indstillingen udelades.

**Eksempel**:

```yaml
maxCurrent: 63
```

---

### `maxPower` {#maxpower}

Maksimal samlet effekt i W.
Værdien `0` betyder, at der ikke er nogen grænse, ligesom hvis indstillingen udelades.
`maxCurrent` og `maxPower` overvåges uafhængigt af hinanden.

**Eksempel**:

```yaml
maxPower: 30000
```

---

### `parent`

Navnet på kredsløbet et niveau højere oppe.
Der er præcis ét kredsløb uden `parent`.
Det er hovedkredsløbet.

**Eksempel**:

```yaml
parent: main
```

---

### `meter`

Henvisning til en [måler](/da/reference/configuration/meters#name), der måler belastningen i hele kredsløbet.
Uden en måler er belastningen summen af belastningerne fra de tilknyttede ladepunkter, varmeenheder og underkredsløb.
En måler i et kredsløb med `maxCurrent` skal levere strømstyrken for hver fase.

**Eksempel**:

```yaml
meter: grid
```

---

### `getMaxCurrent` {#getmaxcurrent}

[Plugin](/da/reference/plugins), der leverer den maksimale strømstyrke i A.
Værdien erstatter `maxCurrent`.
Hvis pluginet returnerer en fejl, gælder `maxCurrent`, så den indstilling bør altid angives.
Værdien `0` betyder, at der ikke er nogen grænse.

**Eksempel**:

```yaml
getMaxCurrent:
  source: mqtt
  topic: ext/maxcurrent
  timeout: 5m
```

---

### `getMaxPower` {#getmaxpower}

[Plugin](/da/reference/plugins), der leverer den maksimale effekt i W.
Værdien erstatter `maxPower`.
Hvis pluginet returnerer en fejl, gælder `maxPower`, så den indstilling bør altid angives.
Værdien `0` betyder, at der ikke er nogen grænse.

**Eksempel**:

```yaml
getMaxPower:
  source: mqtt
  topic: ext/maxpower
  timeout: 5m
```

---

### `timeout`

Den maksimalt tilladte alder for måleværdierne.
Hvis måleren ikke leverer nye værdier inden for den tid, betragtes kredsløbet som overbelastet.

**Standardværdi:** `1m`

**Eksempel**:

```yaml
timeout: 2m
```
