---
title: "Další skvělé projekty"
description: "Komunitní projekty postavené na evcc, od dashboardů pro Grafanu a E-Ink displejů až po automatizace, které ladí cenové stropy a špičky odběru ze sítě."
translatedFrom: "858fe41ab9e8"
---

Komunita kolem evcc je plná kreativních lidí.
Ať jde o dashboard, LED kruh nebo aplikaci v liště nabídek, najdete tu skvělé projekty, které evcc dále vylepšují.
Všechny tyto projekty vyvíjejí jejich autoři nezávisle a nejsou součástí evcc.

## Displeje, dashboardy a aplikace {#displays}

- [ha-puzzles/evcc-grafana-dashboards](https://github.com/ha-puzzles/evcc-grafana-dashboards): dashboardy pro Grafanu k vizualizaci nabíjecích relací a energetických dat
- [mkshb/hass-evcc-card](https://github.com/mkshb/hass-evcc-card): karta Lovelace, která zobrazuje přehled evcc v dashboardech Home Assistantu
- [powelllens/evcc_eink_monitor](https://github.com/powelllens/evcc_eink_monitor): E-Ink displej, který zobrazuje aktuální stav evcc
- [maschiach/evcc_power_ring](https://github.com/maschiach/evcc_power_ring): LED kruh, který vizualizuje aktuální stav evcc
- [fabiofdsantos/EVCCStatusBar](https://github.com/fabiofdsantos/EVCCStatusBar): aplikace pro lištu nabídek macOS s živým přehledem energie a stavem nabíjení
- [tobymarks/evcc-garage-display](https://github.com/tobymarks/evcc-garage-display): dotykový displej vedle nabíječky (ESP32-4848S040C), který zobrazuje nabíjecí výkon a solární podíl a umožňuje přepínat režimy nabíjení; lze ho nainstalovat přímo z prohlížeče
- [flushbug/wallbox-knob-display](https://github.com/flushbug/wallbox-knob-display): kulatý displej s otočným ovladačem vedle nabíječky (ESP32-C3), který zobrazuje solární a nabíjecí výkon, stavy nabití baterií a aktivní fáze a přepíná režimy nabíjení. Běží jako balíček ESPHome pro Home Assistant nebo jako samostatný firmware, který komunikuje přímo s evcc.
- [andig/evcc-knob](https://github.com/andig/evcc-knob): dálkový ovladač pro M5Stack Dial, který zobrazuje stav nabíjení, tok energie a plán nabíjení, umožňuje otočným prstencem nastavit režim a limit nabíjení a přiřazuje vozidla podle RFID štítku
- [mheckner/evcc-knob-display](https://github.com/mheckner/evcc-knob-display): kulatý displej s otočným prstencem (ESP32-S3, Waveshare 1,8 ″ nebo Elecrow 2,1 ″), který vychází z návrhu evcc-knob, zobrazuje stav nabíjení, tok energie a plán nabíjení a umožňuje nastavit režim a limit nabíjení
- [BraweProg2/evcc-Charge-Report-Generator](https://github.com/BraweProg2/evcc-Charge-Report-Generator): Malá aplikace pro počítač, která načte export nabíjecích relací z evcc (.xlsx, .csv nebo .json), umožní vám vybrat fakturační měsíc, řidiče, nabíjecí bod, identifikátor, vozidlo a cenu elektřiny a vytvoří jedno- nebo vícestránkový přehled nabíjecích relací v PDF ve formátu A4.
- [marcklingen/evcc-optimizer-plan-view](https://github.com/marcklingen/evcc-optimizer-plan-view): archivuje plány optimalizátoru evcc a porovnává uložený plán s údaji o soláru, baterii, nabíjení, síti a cenách energie, které evcc zaznamenalo

## Automatizace a řízení {#automations}

- [ohAnd/EOS_connect](https://github.com/ohAnd/EOS_connect): propojuje energetický optimalizátor EOS s evcc a zobrazuje výsledky na vlastní webové stránce
- [mafeko/ladegast](https://github.com/mafeko/ladegast): Hosté mohou nabíjet u vaší nabíječky přes osobní odkaz a PIN. Sami přepínají režim nabíjení a vidí své vlastní relace a náklady, vaše instance evcc přitom zůstává soukromá.
- [mobilewhatelse/viertelstunden-waechter](https://github.com/mobilewhatelse/viertelstunden-waechter): integrace pro Home Assistant, která drží nejvyšší čtvrthodinový odběr ze sítě pod limitem pro síťové tarify podle výkonu. Na nabíjecím bodě nastavuje jen strop, takže vaše instance evcc pod ním dál reguluje.
- [jmerhar/evcc-smart-limit](https://github.com/jmerhar/evcc-smart-limit): nastavuje cenový strop chytrého nabíjení pro nabíjecí bod na cenu nejlevnějších hodin uplynulého týdne a předpovědi, přizpůsobený energii, kterou vozidlo ještě potřebuje. Vhodné pro vozidla nabíjená nepravidelně, bez plánu nabíjení ani doby odjezdu.

Chybí tu nějaký projekt?
[Upravte tuto stránku](https://github.com/evcc-io/docs/edit/main/src/content/docs/en/smarthome/awesome.md) a přidejte ho.
