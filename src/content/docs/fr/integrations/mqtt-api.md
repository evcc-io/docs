---
title: "API MQTT"
description: "evcc publie via MQTT l’état de votre site, points de charge, véhicules et batterie domestique, et accepte des topics pour modifier modes, limites et plans de charge."
sidebar:
  order: 2
translatedFrom: "1a6f893cb3de"
---

L’[état de l’API](/fr/reference/state) est également publié via MQTT.
Chaque champ devient un topic distinct ; les objets imbriqués et les listes sont convertis en sous-topics individuels (l’index commence à `1`).

## Topics en lecture seule

### Site

- `evcc/site/siteTitle` : titre du site
- `evcc/site/currency` : devise configurée
- `evcc/site/homePower` : consommation actuelle de la maison (W)
- `evcc/site/pvPower` : production solaire actuelle (W)
- `evcc/site/grid/power` : puissance actuelle du réseau (W, positive = import)
- `evcc/site/battery/power` : puissance de la batterie (W, positive = décharge)
- `evcc/site/battery/soc` : niveau de charge de la batterie (%)
- `evcc/site/battery/price` : prix de l’énergie stockée dans la batterie (par kWh)
- `evcc/site/battery/co2` : intensité de CO₂ de l’énergie stockée dans la batterie (g/kWh)
- `evcc/site/battery/pvShare` : part solaire de l’énergie stockée dans la batterie (0 à 1)
- `evcc/site/autarkyHome` : part de la consommation actuelle de la maison couverte par l’énergie solaire, directement ou via la batterie (0 à 1)
- `evcc/site/autarkyLoadpoints` : part de la consommation actuelle des points de charge couverte par l’énergie solaire, directement ou via la batterie (0 à 1)
- `evcc/site/tariffGrid` : tarif actuel d’import du réseau
- `evcc/site/tariffFeedIn` : tarif actuel d’export vers le réseau
- `evcc/site/tariffCo2` : intensité de CO₂ actuelle
- `evcc/site/tariffPriceHome` : prix actuel de l’énergie consommée par la maison (par kWh), l’énergie solaire étant valorisée au tarif d’export vers le réseau et l’énergie fournie par la batterie au prix de l’énergie qu’elle stocke
- `evcc/site/tariffCo2Home` : intensité de CO₂ actuelle de l’énergie consommée par la maison (g/kWh)
- `evcc/site/tariffPriceLoadpoints` : prix actuel de l’énergie utilisée pour la charge (par kWh), calculé de la même manière
- `evcc/site/tariffCo2Loadpoints` : intensité de CO₂ actuelle de l’énergie utilisée pour la charge (g/kWh)
- `evcc/site/batteryGridChargeActive` : charge de la batterie depuis le réseau en cours (true/false)

### Points de charge

Les points de charge sont numérotés à partir de `1`.

- `evcc/loadpoints` : nombre de points de charge disponibles
- `evcc/loadpoints/<id>/title` : titre du point de charge
- `evcc/loadpoints/<id>/connected` : véhicule branché (true/false)
- `evcc/loadpoints/<id>/charging` : charge en cours (true/false)
- `evcc/loadpoints/<id>/enabled` : point de charge activé (true/false)
- `evcc/loadpoints/<id>/mode` : mode de charge (`off`, `smart`, `now`)
- `evcc/loadpoints/<id>/alwaysCharge` : option « Toujours en charge » (`off`, `on`, `once`)
- `evcc/loadpoints/<id>/chargePower` : puissance de charge actuelle (W)
- `evcc/loadpoints/<id>/chargedEnergy` : énergie chargée pendant la session (Wh)
- `evcc/loadpoints/<id>/chargeDuration` : durée de charge (ns)
- `evcc/loadpoints/<id>/chargeRemainingDuration` : durée de charge restante (ns)
- `evcc/loadpoints/<id>/chargeRemainingEnergy` : énergie restante (Wh)
- `evcc/loadpoints/<id>/chargeTotalImport` : index total du compteur de charge (Wh)
- `evcc/loadpoints/<id>/vehicleName` : identifiant du véhicule
- `evcc/loadpoints/<id>/vehicleTitle` : nom d’affichage du véhicule
- `evcc/loadpoints/<id>/vehicleSoc` : niveau de charge du véhicule (%)
- `evcc/loadpoints/<id>/vehicleRange` : autonomie du véhicule (km)
- `evcc/loadpoints/<id>/phasesActive` : phases actives
- `evcc/loadpoints/<id>/planActive` : plan de charge actuellement actif (true/false)
- `evcc/loadpoints/<id>/sessionEnergy` : énergie de la session (Wh)
- `evcc/loadpoints/<id>/sessionSolarPercentage` : part d’énergie autoproduite de la session (%)
- `evcc/loadpoints/<id>/smartCostActive` : charge réseau intelligente actuellement active (true/false)
- `evcc/loadpoints/<id>/effectivePriority` : priorité effective

:::caution[Autres topics]
Cette liste est incomplète.
Pour voir tous les topics disponibles, utilisez [MQTT Explorer](https://mqtt-explorer.com/).
:::

## Topics en écriture

Pour modifier un topic en écriture, ajoutez `/set` au topic et publiez la nouvelle valeur.

```bash
mosquitto_pub -t "evcc/loadpoints/1/phasesConfigured/set" -m "3"
```

Les dates et heures sont exprimées en UTC au format `yyyy-mm-ddThh:mm:ssZ`, p. ex. `2023-03-05T07:00:00Z` (= 5 mars 2023, 8 h 00 CET).

Les chaînes suivantes sont reconnues comme valeurs vides : `nil`, `null`, `none`, `-`.
Utilisez-les pour réinitialiser des seuils définis auparavant :

```bash
mosquitto_pub -t "evcc/site/batteryGridChargeLimit/set" -m "none"
```

### Site

- `evcc/site/prioritySoc` : niveau de charge prioritaire de la batterie
- `evcc/site/bufferSoc` : niveau de charge tampon de la batterie
- `evcc/site/bufferStartSoc` : niveau de charge de la batterie à partir duquel le tampon s’active
- `evcc/site/residualPower` : puissance résiduelle au réseau
- `evcc/site/batteryGridChargeLimit` : limite de prix pour la charge de la batterie depuis le réseau
- `evcc/site/batteryDischargeControl` : activer/désactiver le contrôle de la décharge de la batterie (true/false)
- `evcc/site/batteryMode` : mode de batterie imposé de l’extérieur (`normal`, `holddischarge`, `charge`, `holdcharge`, `discharge`), pilote directement toutes les batteries contrôlables, prime sur les autres modes d’evcc et se réinitialise après 60 s
- `evcc/site/smartCostLimit` : limite de la charge réseau intelligente, appliquée à tous les points de charge
- `evcc/site/smartFeedInPriorityLimit` : limite de priorité à l’export, appliquée à tous les points de charge

### Points de charge

- `evcc/loadpoints/<id>/mode` : mode de charge (`off`, `smart`, `now`)
- `evcc/loadpoints/<id>/alwaysCharge` : option « Toujours en charge » (`off`, `on`, `once`), uniquement en mode Intelligent
- `evcc/loadpoints/<id>/minSoc` : niveau de charge minimal
- `evcc/loadpoints/<id>/limitSoc` : limite de niveau de charge en %, uniquement pour les véhicules connectés à evcc (via leur API)
- `evcc/loadpoints/<id>/limitEnergy` : limite d’énergie en kWh, uniquement pour les véhicules sans connexion à evcc
- `evcc/loadpoints/<id>/planEnergy` : énergie du plan de charge (contenu JSON : `{"value": 50, "time": "2023-03-05T07:00:00Z"}`)
- `evcc/loadpoints/<id>/phasesConfigured` : phases configurées
- `evcc/loadpoints/<id>/minCurrent` : courant de charge minimal
- `evcc/loadpoints/<id>/maxCurrent` : courant de charge maximal
- `evcc/loadpoints/<id>/solarShare` : part solaire de la puissance de charge minimale (0 à 1)
- `evcc/loadpoints/<id>/enableThreshold` : seuil d’activation
- `evcc/loadpoints/<id>/enableDelay` : délai d’activation (s)
- `evcc/loadpoints/<id>/disableThreshold` : seuil de désactivation
- `evcc/loadpoints/<id>/disableDelay` : délai de désactivation (s)
- `evcc/loadpoints/<id>/batteryboost` : boost batterie activé (1/0)
- `evcc/loadpoints/<id>/batteryBoostLimit` : limite de niveau de charge du boost batterie
- `evcc/loadpoints/<id>/priority` : valeur de priorité
- `evcc/loadpoints/<id>/smartCostLimit` : limite de la charge réseau intelligente
- `evcc/loadpoints/<id>/smartFeedInPriorityLimit` : limite de priorité à l’export
- `evcc/loadpoints/<id>/planStrategy` : stratégie du plan de charge (JSON)
- `evcc/loadpoints/<id>/vehicle` : définir le véhicule par son nom

### Véhicules

Pour les noms de véhicules, voir `evcc/vehicles`.

- `evcc/vehicles/<name>/minSoc` : niveau de charge minimal en %
- `evcc/vehicles/<name>/limitSoc` : limite de niveau de charge en %
- `evcc/vehicles/<name>/planSoc` : niveau de charge du plan de charge (contenu JSON : `{"value": 50, "time": "2023-03-05T07:00:00Z"}`)
- `evcc/vehicles/<name>/planStrategy` : stratégie du plan de charge (JSON)
