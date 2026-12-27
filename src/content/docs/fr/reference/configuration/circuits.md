---
title: "circuits"
description: "Dans evcc.yaml, gérez la charge par circuits imbriqués, avec compteurs, limites de courant et de puissance (fixes ou dynamiques) et affectation des points de charge."
sidebar:
  order: 8
translatedFrom: "0e22a2d1a99f"
---

`circuits` contient la liste des circuits utilisés pour la gestion de la charge.
Chaque circuit limite le courant, la puissance ou les deux pour les points de charge et les points de chauffage qui lui sont affectés.
Pour comprendre le fonctionnement et savoir comment configurer les circuits dans l’interface, consultez [Gestion de la charge](/fr/features/loadmanagement).

**Par exemple** :

```yaml
circuits:
  - name: main
    title: Raccordement au réseau
    maxCurrent: 63
    maxPower: 30000
    meter: grid
  - name: garage
    title: Garage
    maxCurrent: 25
    parent: main

loadpoints:
  - title: Borne de gauche
    charger: wallbox_left
    circuit: garage
  - title: Borne de droite
    charger: wallbox_right
    circuit: garage
  - title: Pompe à chaleur
    charger: heatpump
    circuit: main
```

Les circuits définis dans `evcc.yaml` s’affichent dans l’interface, mais ne peuvent pas y être modifiés.
Les circuits définis dans `evcc.yaml` et ceux créés dans l’interface ne peuvent pas être utilisés ensemble.

---

## Paramètres obligatoires

### `name`

Nom unique du circuit.
Les autres circuits y font référence via [`parent`](#parent) et les points de charge via [`circuit`](/fr/reference/configuration/loadpoints#circuit).

**Par exemple** :

```yaml
name: main
```

---

## Paramètres facultatifs

### `title`

Nom du circuit dans l’interface.
Si aucun titre n’est défini, l’interface affiche la valeur de `name`.

**Par exemple** :

```yaml
title: Raccordement au réseau
```

---

### `maxCurrent` {#maxcurrent}

Courant maximal par phase, en A.
Une valeur de `0` signifie qu’aucune limite ne s’applique, comme si le paramètre était omis.

**Par exemple** :

```yaml
maxCurrent: 63
```

---

### `maxPower` {#maxpower}

Puissance totale maximale, en W.
Une valeur de `0` signifie qu’aucune limite ne s’applique, comme si le paramètre était omis.
Les limites `maxCurrent` et `maxPower` sont surveillées indépendamment l’une de l’autre.

**Par exemple** :

```yaml
maxPower: 30000
```

---

### `parent`

Nom du circuit situé au niveau immédiatement supérieur.
Il doit y avoir exactement un circuit sans `parent`.
Il s’agit du circuit racine.

**Par exemple** :

```yaml
parent: main
```

---

### `meter`

Référence à un [compteur](/fr/reference/configuration/meters#name) qui mesure la charge de l’ensemble du circuit.
En l’absence de compteur, la charge correspond à la somme des charges des points de charge, des points de chauffage et des sous-circuits qui lui sont affectés.
Si `maxCurrent` est défini pour le circuit, le compteur doit fournir le courant de chaque phase.

**Par exemple** :

```yaml
meter: grid
```

---

### `getMaxCurrent` {#getmaxcurrent}

[Plugin](/fr/reference/plugins) qui fournit le courant maximal en A.
La valeur fournie remplace `maxCurrent`.
Si le plugin renvoie une erreur, la valeur de `maxCurrent` s’applique ; il est donc recommandé de toujours définir aussi ce paramètre.
Une valeur de `0` signifie qu’aucune limite ne s’applique.

**Par exemple** :

```yaml
getMaxCurrent:
  source: mqtt
  topic: ext/maxcurrent
  timeout: 5m
```

---

### `getMaxPower` {#getmaxpower}

[Plugin](/fr/reference/plugins) qui fournit la puissance maximale en W.
La valeur fournie remplace `maxPower`.
Si le plugin renvoie une erreur, la valeur de `maxPower` s’applique ; il est donc recommandé de toujours définir aussi ce paramètre.
Une valeur de `0` signifie qu’aucune limite ne s’applique.

**Par exemple** :

```yaml
getMaxPower:
  source: mqtt
  topic: ext/maxpower
  timeout: 5m
```

---

### `timeout`

Durée de validité maximale des mesures du compteur.
Si le compteur ne fournit aucune mesure au-delà de ce délai, le circuit est considéré comme surchargé.

**Valeur par défaut :** `1m`

**Par exemple** :

```yaml
timeout: 2m
```
