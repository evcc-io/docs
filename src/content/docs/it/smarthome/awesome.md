---
title: "Altri progetti fantastici"
description: "Raccoglie i progetti della community basati su evcc, dalle dashboard Grafana ai display E-Ink fino alle automazioni su limite di prezzo e picchi di prelievo dalla rete."
translatedFrom: "858fe41ab9e8"
---

La community di evcc è piena di creatività.
Che si tratti di una dashboard, di un anello LED o di un’app per la barra dei menu: qui trovi progetti fantastici che rendono evcc ancora migliore.
Sono tutti sviluppati in modo indipendente dai rispettivi autori e non fanno parte di evcc.

## Display, dashboard e app {#displays}

- [ha-puzzles/evcc-grafana-dashboards](https://github.com/ha-puzzles/evcc-grafana-dashboards): dashboard Grafana per visualizzare sessioni di ricarica e dati energetici
- [mkshb/hass-evcc-card](https://github.com/mkshb/hass-evcc-card): scheda Lovelace che mostra la panoramica di evcc nelle dashboard di Home Assistant
- [powelllens/evcc_eink_monitor](https://github.com/powelllens/evcc_eink_monitor): display E-Ink che mostra lo stato attuale di evcc
- [maschiach/evcc_power_ring](https://github.com/maschiach/evcc_power_ring): anello LED che visualizza lo stato attuale di evcc
- [fabiofdsantos/EVCCStatusBar](https://github.com/fabiofdsantos/EVCCStatusBar): app per la barra dei menu di macOS con panoramica energetica in tempo reale e stato di ricarica
- [tobymarks/evcc-garage-display](https://github.com/tobymarks/evcc-garage-display): display touch accanto al caricabatterie (ESP32-4848S040C) che mostra la potenza di ricarica e la quota solare e permette di cambiare la modalità di ricarica, installabile direttamente dal browser
- [flushbug/wallbox-knob-display](https://github.com/flushbug/wallbox-knob-display): display rotondo a manopola accanto al caricabatterie (ESP32-C3) che mostra la potenza solare e di ricarica, i livelli di carica delle batterie e le fasi attive e permette di cambiare la modalità di ricarica. Funziona come pacchetto ESPHome per Home Assistant oppure come firmware autonomo che comunica direttamente con evcc.
- [andig/evcc-knob](https://github.com/andig/evcc-knob): comando a distanza per M5Stack Dial che mostra lo stato di ricarica, il flusso di energia e il piano di ricarica, permette di impostare la modalità e il limite di ricarica con la ghiera e assegna i veicoli tramite tag RFID
- [mheckner/evcc-knob-display](https://github.com/mheckner/evcc-knob-display): display rotondo con ghiera (ESP32-S3, Waveshare da 1,8 pollici o Elecrow da 2,1 pollici) basato sul design di evcc-knob, che mostra lo stato di ricarica, il flusso di energia e il piano di ricarica e permette di impostare la modalità e il limite di ricarica
- [BraweProg2/evcc-Charge-Report-Generator](https://github.com/BraweProg2/evcc-Charge-Report-Generator): una piccola applicazione per computer che legge un file di esportazione delle sessioni di ricarica di evcc (.xlsx, .csv o .json), ti permette di scegliere il mese di fatturazione, il conducente, il punto di ricarica, l’identificatore, il veicolo e il prezzo dell’energia e genera un resoconto delle sessioni di ricarica in formato PDF, su una o più pagine A4.
- [marcklingen/evcc-optimizer-plan-view](https://github.com/marcklingen/evcc-optimizer-plan-view): archivia i piani dell’ottimizzatore di evcc e confronta un piano salvato con i valori registrati da evcc relativi al solare, alla batteria, alla ricarica, alla rete e al prezzo dell’energia

## Automazioni e controllo {#automations}

- [ohAnd/EOS_connect](https://github.com/ohAnd/EOS_connect): collega l’ottimizzatore energetico EOS con evcc e mostra i risultati su una pagina web dedicata
- [mafeko/ladegast](https://github.com/mafeko/ladegast): Permetti agli ospiti di ricaricare al tuo caricabatterie con un link personale e un PIN. Possono cambiare la modalità di ricarica e vedere le proprie sessioni e i relativi costi, mentre evcc resta privato.
- [mobilewhatelse/viertelstunden-waechter](https://github.com/mobilewhatelse/viertelstunden-waechter): integrazione per Home Assistant che mantiene sotto un limite il prelievo dalla rete più alto sul quarto d’ora per le tariffe di rete basate sulla potenza. Imposta solo un tetto sul punto di ricarica, così la tua istanza evcc continua a regolare al di sotto.
- [jmerhar/evcc-smart-limit](https://github.com/jmerhar/evcc-smart-limit): imposta il limite di prezzo della ricarica intelligente del punto di ricarica sul prezzo delle ore più economiche della settimana scorsa e della previsione, calibrato sull’energia che l’auto deve ancora ricevere. Pensato per auto ricaricate in modo irregolare, senza piano di ricarica né orario di partenza.

Manca un progetto?
[Modifica questa pagina](https://github.com/evcc-io/docs/edit/main/src/content/docs/en/smarthome/awesome.md) per aggiungerlo.
