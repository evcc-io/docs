---
title: "circuits"
description: "Definisci in evcc.yaml circuiti per la gestione del carico con limiti di corrente e potenza, anche dinamici, sotto-circuiti e contatori, e assegna i punti di ricarica."
sidebar:
  order: 8
translatedFrom: "0e22a2d1a99f"
---

`circuits` è un elenco di circuiti per la gestione del carico.
Ogni circuito limita la corrente, la potenza o entrambe per i punti di ricarica e i riscaldatori che gli sono assegnati.
Per capire come funziona e come configurarla nell’interfaccia, consulta [Gestione del carico](/it/features/loadmanagement).

**Ad esempio**:

```yaml
circuits:
  - name: main
    title: Allacciamento alla rete
    maxCurrent: 63
    maxPower: 30000
    meter: grid
  - name: garage
    title: Garage
    maxCurrent: 25
    parent: main

loadpoints:
  - title: Wallbox a sinistra
    charger: wallbox_left
    circuit: garage
  - title: Wallbox a destra
    charger: wallbox_right
    circuit: garage
  - title: Pompa di calore
    charger: heatpump
    circuit: main
```

I circuiti definiti in `evcc.yaml` compaiono nell’interfaccia, ma non si possono modificare da lì.
Non è possibile combinare i circuiti definiti in `evcc.yaml` con quelli creati nell’interfaccia.

---

## Parametri obbligatori

### `name`

Nome univoco del circuito.
Gli altri circuiti vi fanno riferimento tramite [`parent`](#parent), i punti di ricarica tramite [`circuit`](/it/reference/configuration/loadpoints#circuit).

**Ad esempio**:

```yaml
name: main
```

---

## Parametri facoltativi

### `title`

Nome del circuito nell’interfaccia.
Se non specifichi un titolo, l’interfaccia mostra il valore di `name`.

**Ad esempio**:

```yaml
title: Allacciamento alla rete
```

---

### `maxCurrent` {#maxcurrent}

Corrente massima per fase in A.
Il valore `0` indica che non c’è alcun limite, come quando si omette il parametro.

**Ad esempio**:

```yaml
maxCurrent: 63
```

---

### `maxPower` {#maxpower}

Potenza totale massima in W.
Il valore `0` indica che non c’è alcun limite, come quando si omette il parametro.
I limiti `maxCurrent` e `maxPower` vengono monitorati separatamente.

**Ad esempio**:

```yaml
maxPower: 30000
```

---

### `parent`

Nome del circuito di livello immediatamente superiore.
Un solo circuito è privo di `parent`.
È il circuito principale.

**Ad esempio**:

```yaml
parent: main
```

---

### `meter`

Riferimento a un [contatore](/it/reference/configuration/meters#name) che misura il carico dell’intero circuito.
Senza un contatore, il carico è la somma dei carichi dei punti di ricarica, dei riscaldatori e dei sotto-circuiti assegnati al circuito.
Il contatore di un circuito con `maxCurrent` deve fornire i valori di corrente per ogni fase.

**Ad esempio**:

```yaml
meter: grid
```

---

### `getMaxCurrent` {#getmaxcurrent}

[Plugin](/it/reference/plugins) che fornisce la corrente massima in A.
Il valore sostituisce `maxCurrent`.
Se il plugin restituisce un errore, si applica `maxCurrent`, quindi è bene impostare sempre anche questo parametro.
Il valore `0` indica che non c’è alcun limite.

**Ad esempio**:

```yaml
getMaxCurrent:
  source: mqtt
  topic: ext/maxcurrent
  timeout: 5m
```

---

### `getMaxPower` {#getmaxpower}

[Plugin](/it/reference/plugins) che fornisce la potenza massima in W.
Il valore sostituisce `maxPower`.
Se il plugin restituisce un errore, si applica `maxPower`, quindi è bene impostare sempre anche questo parametro.
Il valore `0` indica che non c’è alcun limite.

**Ad esempio**:

```yaml
getMaxPower:
  source: mqtt
  topic: ext/maxpower
  timeout: 5m
```

---

### `timeout`

Tempo massimo per cui i valori del contatore restano validi.
Se il contatore non fornisce nuovi valori entro questo intervallo, il circuito viene considerato sovraccarico.

**Valore predefinito:** `1m`

**Ad esempio**:

```yaml
timeout: 2m
```
