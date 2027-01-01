---
title: "Konfiguration"
description: "Få overblik over den filbaserede konfiguration med evcc.yaml, hvor filen ligger, hvordan den er opbygget, og hvilke sektioner der beskriver dit anlæg og dine enheder."
sidebar:
  order: 1
translatedFrom: "e4ff54abf27a"
---

evcc kan konfigureres på to måder:

**1. Konfiguration i brugerfladen (anbefalet)**

Konfigurationen foregår i brugerfladen under **Opsætning**.
Indstillingerne gemmes automatisk i databasen.
Du finder flere oplysninger under [Konfiguration](/da/installation/configuration).

**2. Filbaseret konfiguration**

Konfiguration via filen `evcc.yaml` understøttes fortsat.
Denne sektion dokumenterer den YAML-baserede konfiguration.

:::note[Brug side om side]
Begge konfigurationsmetoder kan bruges side om side.
Enheder (ladepunkter, målere, solcelleanlæg, hjemmebatterier, køretøjer) flettes sammen fra begge kilder.
For andre indstillinger har konfigurationen i brugerfladen forrang.
Detaljer finder du i [FAQ](/da/faq#ui-migration).
:::

## Filbaseret konfiguration (evcc.yaml)

Konfigurationsfilen er skrevet i YAML-format og hedder som standard `evcc.yaml`.
Den ligger enten i samme mappe som evcc selv eller på POSIX-systemer (f.eks. Linux) i `/etc/evcc.yaml`.

Du kan angive en anden sti ved opstart: `evcc -c /path/to/evcc.yaml`

### Miljøvariabler {#env}

Du kan også angive enkelte værdier som miljøvariabler i stedet for i filen.
Navnet består af `EVCC_` efterfulgt af nøglen med store bogstaver, og indlejrede nøgler adskilles med understreg, f.eks. `EVCC_LOG`, `EVCC_NETWORK_PORT` eller `EVCC_SPONSORTOKEN`.

Tag f.eks. følgende indstillinger i `evcc.yaml`:

```yaml
log: debug
network:
  port: 80
```

Som miljøvariabler ser de sådan ud:

```sh
EVCC_LOG=debug
EVCC_NETWORK_PORT=80
```

### Deaktiver netværkstjenester {#disable-services}

Netværkstjenesterne for EEBUS, OCPP og SEMP startes som standard, selv om ingen af dine enheder bruger dem.
Hvis du vil holde antallet af åbne netværksporte på et minimum, kan du deaktivere hver tjeneste for sig.
Du kan kun deaktivere tjenesterne via miljøvariabler eller kommandolinjeparametre, ikke i `evcc.yaml` eller i brugerfladen.

| Tjeneste                                        | Miljøvariabel             | Kommandolinjeparameter | Standardport |
| ----------------------------------------------- | ------------------------- | ---------------------- | ------------ |
| EEBUS                                           | `EVCC_DISABLE_EEBUS=true` | `--disable-eebus`      | 4712/tcp     |
| OCPP-server                                     | `EVCC_DISABLE_OCPP=true`  | `--disable-ocpp`       | 8887/tcp     |
| [SEMP](/da/integrations/sma-sunny-home-manager) | `EVCC_DISABLE_SEMP=true`  | `--disable-semp`       | 1900/udp     |

Hvordan du angiver dem, afhænger af din installation; se [Linux](/da/installation/linux#environment-variables) eller [Docker](/da/installation/docker#compose).

Dine gemte indstillinger bevares, mens en tjeneste er deaktiveret.
Eksisterende EEBUS-parringer er stadig gyldige, når du aktiverer tjenesten igen.

:::caution
Enheder, der er afhængige af en deaktiveret tjeneste, fungerer ikke længere.
Hvis en oplader i din `evcc.yaml` er afhængig af en deaktiveret tjeneste, startes ingen af dine ladepunkter.
Hvis du deaktiverer EEBUS, kan dit netselskab heller ikke sende [eksterne grænser](/da/external-limit) via EEBUS.
:::

### Opbygning

Konfigurationsfilen indeholder flere sektioner.
For at sektionerne kan henvise til hinanden, har enhederne en `name`-parameter, der identificerer dem.

En eksempelfil med mange parametre finder du her:
https://github.com/evcc-io/evcc/blob/master/evcc.dist.yaml

Her er et overblik over sammenhængen mellem de vigtigste dele af
konfigurationen:

```mermaid
graph TD;
    site("site (Hjem)")
    subgraph loadpoints
      loadpointA("Carport (charger: KEBA)")
      loadpointB("Garage (charger: Wallbe)")
    end
    subgraph meters
      meterGrid("Discovergy")
      meterPV("SMA Tripower")
      meterBattery("LG RESU")
    end
    subgraph vehicles
      vehicleA("VW ID.4")
      vehicleB("Renault Zoe")
      vehicleC("Tesla Model Y")
    end

    loadpointA -- loadpoint.1 --> site
    loadpointB -- loadpoint.2 --> site

    vehicleA --> loadpointA
    vehicleB --> loadpointA
    vehicleB --> loadpointB
    vehicleC --> loadpointB

    meterGrid -- meters.grid --> site
    meterPV -- meters.pvs --> site
    meterBattery -- meters.batterys --> site
```

### Hvordan fungerer evcc? (et kig under kølerhjelmen)

For at systemet kan fungere, er en elnetsmåler (`grid`-måler) vigtig.
Den bestemmer den aktuelle overskudseffekt.
Måling af den producerede effekt har her ingen betydning for funktionen.
Det er også muligt at køre evcc uden elnetsmåler, se [FAQ](/da/faq#configuration).

Overskudseffekten sammenlignes med den minimale effekt, der kræves til opladning. Hvis
den rækker, startes opladningen.

Den minimale effekt, der kræves til opladning, beregnes ud fra værdierne `minCurrent`
og `phases`, som defineres pr. `loadpoint` (en gruppe opladere på samme sted).
Se [`loadpoints`](/da/reference/configuration/loadpoints) for flere
oplysninger.

F.eks.: `phases: 1` og `minCurrent: 8`

1 (faser) × 8 A (minCurrent) × 230 V (netspænding) = 1.840 W (minimal effekt, der kræves til opladning)

#### Muligheder for justering

Normalt svarer overskudseffekten til den tilgængelige ladeeffekt.
Den tilgængelige ladeeffekt kan dog justeres individuelt med følgende parametre:

- Anlæg: `residualpower`
- Anlæg: `prioritySoc`
- Anlæg: `bufferSoc`
- Anlæg: `aux`
- Ladepunkt: `enable: threshold`
- Ladepunkt: `disable: threshold`

De mulige indstillinger fremgår af beskrivelsen af den enkelte
parameter.

- [Konfigurationsparametre for anlægget](/da/reference/configuration/site)
- [Konfigurationsparametre for ladepunkter](/da/reference/configuration/loadpoints)

### Anlæg

Et [anlæg](/da/reference/configuration/site) beskriver din hjemmeinstallation med de relevante enheder og
står for at regulere den tilgængelige effekt.

### Ladepunkt

Et [ladepunkt](/da/reference/configuration/loadpoints) beskriver ladeinfrastrukturen og samler
eksisterende _opladere_, _køretøjer_ og alt andet, et ladepunkt har brug for.

### Opladere

Sektionen [Opladere](/da/reference/configuration/chargers) indeholder en liste over dine opladere og deres egenskaber, f.eks.
hvordan de adresseres.

### Målere

[Målere](/da/reference/configuration/meters) er en liste over enheder, der måler forskellige effektflow. Det
omfatter:

- Effekt importeret fra og eksporteret til elnettet
- Effekt produceret af solcelleanlægget
- Køretøjets ladestrøm (hvis opladeren ikke selv måler den)
- Effektflow for hjemmebatteri(er)

### Enheder til effektbegrænsning

[Enheder til effektbegrænsning](/da/reference/configuration/curtailers) er enheder, der kun begrænser solcelleanlæggets eksport til elnettet
efter anmodning fra netselskabet (§ 9 EEG), f.eks. SMA Sunny Home Manager 2.0 eller den styrende
inverter i et anlæg med flere invertere.

### Køretøjer

Her kan du angive dine [køretøjer](/da/reference/configuration/vehicles) og adgangsdata til producentens onlinetjeneste
for at begrænse opladningen til et bestemt opladningsniveau.

### HEMS

evcc kan videresende ladepunkterne og deres ladestrømme til et andet
[Home Energy Management System (HEMS)](/da/reference/configuration/hems), så det kan bruge disse
oplysninger, f.eks. til at styre hjemmebatteriet.

### Beskeder

I denne sektion kan du definere hændelser, du vil have besked om. En
række forskellige systemer understøttes til levering af beskeder.

[Flere oplysninger](/da/reference/configuration/messaging)
