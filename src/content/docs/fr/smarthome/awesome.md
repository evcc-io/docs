---
title: "Autres projets géniaux"
description: "Présente les projets de la communauté evcc, des tableaux de bord Grafana et écrans E-Ink aux automatisations qui ajustent les limites de prix et les pointes réseau."
translatedFrom: "858fe41ab9e8"
---

La communauté evcc ne manque pas de créativité.
Tableau de bord, anneau LED ou application de barre des menus : vous trouverez ici des projets géniaux qui rendent evcc encore meilleur.
Tous sont développés de manière indépendante par leurs auteurs et ne font pas partie d’evcc.

## Écrans, tableaux de bord et applications {#displays}

- [ha-puzzles/evcc-grafana-dashboards](https://github.com/ha-puzzles/evcc-grafana-dashboards) : tableaux de bord Grafana pour visualiser les sessions de charge et les données d’énergie
- [mkshb/hass-evcc-card](https://github.com/mkshb/hass-evcc-card) : carte Lovelace qui affiche la vue d’ensemble d’evcc dans les tableaux de bord Home Assistant
- [powelllens/evcc_eink_monitor](https://github.com/powelllens/evcc_eink_monitor) : écran E-Ink qui affiche l’état actuel d’evcc
- [maschiach/evcc_power_ring](https://github.com/maschiach/evcc_power_ring) : anneau LED qui visualise l’état actuel d’evcc
- [fabiofdsantos/EVCCStatusBar](https://github.com/fabiofdsantos/EVCCStatusBar) : application de barre des menus macOS qui affiche en direct les flux d’énergie et le statut de charge
- [tobymarks/evcc-garage-display](https://github.com/tobymarks/evcc-garage-display) : écran tactile à placer près du chargeur (ESP32-4848S040C) : il affiche la puissance de charge et la part solaire, permet de changer de mode de charge et s’installe directement depuis le navigateur
- [flushbug/wallbox-knob-display](https://github.com/flushbug/wallbox-knob-display) : écran rond à bouton rotatif à placer près du chargeur (ESP32-C3) : il affiche la puissance solaire et la puissance de charge, les niveaux de charge des batteries et les phases actives, et permet de changer de mode de charge. Il fonctionne comme paquet ESPHome pour Home Assistant ou comme firmware autonome qui communique directement avec evcc.
- [andig/evcc-knob](https://github.com/andig/evcc-knob) : télécommande pour le M5Stack Dial qui affiche l’état de la recharge, le flux d’énergie et le plan de charge, permet de régler le mode et la limite de charge à l’aide de l’anneau rotatif et d’attribuer les véhicules à l’aide de badges RFID
- [mheckner/evcc-knob-display](https://github.com/mheckner/evcc-knob-display) : écran rond à anneau rotatif (ESP32-S3, Waveshare 1,8 pouce ou Elecrow 2,1 pouces), inspiré d’evcc-knob, qui affiche l’état de la recharge, le flux d’énergie et le plan de charge et permet de régler le mode et la limite de charge
- [BraweProg2/evcc-Charge-Report-Generator](https://github.com/BraweProg2/evcc-Charge-Report-Generator) : petit utilitaire de bureau qui lit un fichier d’export des sessions de charge d’evcc (.xlsx, .csv ou .json), vous permet de choisir le mois de facturation, le conducteur, le point de charge, l’identifiant, le véhicule et le prix de l’énergie, puis génère un rapport PDF au format A4 d’une ou plusieurs pages qui récapitule les sessions de charge.
- [marcklingen/evcc-optimizer-plan-view](https://github.com/marcklingen/evcc-optimizer-plan-view) : archive les plans de l’optimiseur d’evcc et compare un plan enregistré aux valeurs relevées par evcc pour la production solaire, la batterie, la charge, le réseau et le prix de l’énergie

## Automatisations et pilotage {#automations}

- [ohAnd/EOS_connect](https://github.com/ohAnd/EOS_connect) : relie l’optimiseur d’énergie EOS à evcc et affiche les résultats sur sa propre page web
- [mafeko/ladegast](https://github.com/mafeko/ladegast) : permet à vos invités de recharger sur votre chargeur avec un lien personnel et un code PIN. Ils changent de mode de charge et voient leurs propres sessions de charge et leurs coûts, tandis qu’evcc reste privé.
- [mobilewhatelse/viertelstunden-waechter](https://github.com/mobilewhatelse/viertelstunden-waechter) : intégration Home Assistant qui maintient sous une limite l’import du réseau le plus élevé par quart d’heure pour les tarifs réseau basés sur la puissance. Elle fixe seulement un plafond sur le point de charge, votre instance evcc continue donc de réguler en dessous.
- [jmerhar/evcc-smart-limit](https://github.com/jmerhar/evcc-smart-limit) : définit la limite de prix du point de charge à partir du prix des heures les moins chères de la semaine écoulée et de la prévision, en l’ajustant à l’énergie dont le véhicule a encore besoin. Pensé pour les véhicules chargés de manière irrégulière, sans plan de charge ni heure de départ.

Il manque un projet ?
[Modifiez cette page](https://github.com/evcc-io/docs/edit/main/src/content/docs/en/smarthome/awesome.md) pour l’ajouter.
