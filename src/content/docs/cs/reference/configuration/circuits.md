---
title: "circuits"
description: "V souboru evcc.yaml můžete nastavit okruhy pro řízení zátěže, určit pevné i dynamické limity proudu a výkonu, vnořit podokruhy a přiřadit měřiče i nabíjecí body."
sidebar:
  order: 8
translatedFrom: "0e22a2d1a99f"
---

`circuits` je seznam okruhů pro řízení zátěže.
Každý okruh omezuje proud, výkon nebo obojí pro nabíjecí body a topení, které jsou k němu přiřazeny.
Základní informace a postup nastavení v uživatelském rozhraní najdete na stránce [Řízení zátěže](/cs/features/loadmanagement).

**Například**:

```yaml
circuits:
  - name: main
    title: Přípojka k síti
    maxCurrent: 63
    maxPower: 30000
    meter: grid
  - name: garage
    title: Garáž
    maxCurrent: 25
    parent: main

loadpoints:
  - title: Levý wallbox
    charger: wallbox_left
    circuit: garage
  - title: Pravý wallbox
    charger: wallbox_right
    circuit: garage
  - title: Tepelné čerpadlo
    charger: heatpump
    circuit: main
```

Okruhy ze souboru `evcc.yaml` se zobrazují v uživatelském rozhraní, ale nelze je tam upravovat.
Okruhy ze souboru `evcc.yaml` nelze kombinovat s okruhy vytvořenými v uživatelském rozhraní.

---

## Povinné parametry

### `name`

Jedinečný název okruhu.
Ostatní okruhy na něj odkazují pomocí parametru [`parent`](#parent), nabíjecí body pomocí parametru [`circuit`](/cs/reference/configuration/loadpoints#circuit).

**Například**:

```yaml
name: main
```

---

## Volitelné parametry

### `title`

Název okruhu v uživatelském rozhraní.
Pokud tento název nenastavíte, zobrazí se hodnota parametru `name`.

**Například**:

```yaml
title: Přípojka k síti
```

---

### `maxCurrent` {#maxcurrent}

Maximální proud na fázi v ampérech.
Hodnota `0` znamená, že se žádný limit neuplatní, stejně jako při vynechání parametru.

**Například**:

```yaml
maxCurrent: 63
```

---

### `maxPower` {#maxpower}

Maximální celkový výkon ve wattech.
Hodnota `0` znamená, že se žádný limit neuplatní, stejně jako při vynechání parametru.
Limity `maxCurrent` a `maxPower` se sledují nezávisle na sobě.

**Například**:

```yaml
maxPower: 30000
```

---

### `parent`

Název okruhu o jednu úroveň výše.
Právě jeden okruh nemá nastavený parametr `parent`.
Je to hlavní okruh.

**Například**:

```yaml
parent: main
```

---

### `meter`

Odkaz na [měřič](/cs/reference/configuration/meters#name), který měří zátěž celého okruhu.
Bez měřiče se zátěž počítá jako součet zátěží přiřazených nabíjecích bodů, topení a podokruhů.
Měřič okruhu s nastaveným parametrem `maxCurrent` musí poskytovat hodnoty proudu pro jednotlivé fáze.

**Například**:

```yaml
meter: grid
```

---

### `getMaxCurrent` {#getmaxcurrent}

[Plugin](/cs/reference/plugins), který poskytuje maximální proud v ampérech.
Tato hodnota nahrazuje hodnotu parametru `maxCurrent`.
Pokud plugin vrátí chybu, použije se hodnota parametru `maxCurrent`, proto by měl být vždy nastaven i tento parametr.
Hodnota `0` znamená, že se žádný limit neuplatní.

**Například**:

```yaml
getMaxCurrent:
  source: mqtt
  topic: ext/maxcurrent
  timeout: 5m
```

---

### `getMaxPower` {#getmaxpower}

[Plugin](/cs/reference/plugins), který poskytuje maximální výkon ve wattech.
Tato hodnota nahrazuje hodnotu parametru `maxPower`.
Pokud plugin vrátí chybu, použije se hodnota parametru `maxPower`, proto by měl být vždy nastaven i tento parametr.
Hodnota `0` znamená, že se žádný limit neuplatní.

**Například**:

```yaml
getMaxPower:
  source: mqtt
  topic: ext/maxpower
  timeout: 5m
```

---

### `timeout`

Maximální stáří hodnot z měřiče.
Pokud měřič neposkytne žádné hodnoty po dobu delší, než je nastavený časový limit, okruh se považuje za přetížený.

**Výchozí hodnota:** `1m`

**Například**:

```yaml
timeout: 2m
```
