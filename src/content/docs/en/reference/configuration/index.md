---
title: "Configuration"
description: "Overview of file-based configuration with evcc.yaml: where the file lives, how it is structured and which sections describe your site and devices."
sidebar:
  order: 1
---

evcc can be configured in two ways:

**1. UI Configuration (recommended)**

Configuration is done via the web interface under **Configuration**.
Settings are saved automatically in the database.
For more information, see [Configuration](/en/installation/configuration).

**2. File-based Configuration**

Configuration via the `evcc.yaml` file remains supported.
This section documents the YAML-based configuration.

:::note[Parallel Usage]
Both configuration methods can be used in parallel.
Devices (charging points, meters, solar systems, home batteries, vehicles) are merged from both sources.
For other settings, UI configuration takes priority.
Details can be found in the [FAQ](/en/faq#ui-migration).
:::

## File-based Configuration (evcc.yaml)

The configuration file is written in YAML format and is called `evcc.yaml` by default.
It is located either in the same directory as evcc itself, or on POSIX (e.g. Linux) systems in `/etc/evcc.yaml`.

Non-standard paths can be specified at startup: `evcc -c /path/to/evcc.yaml`

### Environment Variables {#env}

Single values can also be set as environment variables instead of in the file.
The name is `EVCC_` followed by the key in uppercase, with nested keys joined by an underscore, e.g. `EVCC_LOG`, `EVCC_NETWORK_PORT` or `EVCC_SPONSORTOKEN`.

For example, take the following settings in `evcc.yaml`:

```yaml
log: debug
network:
  port: 80
```

As environment variables they look like this:

```sh
EVCC_LOG=debug
EVCC_NETWORK_PORT=80
```

### Disable Network Services {#disable-services}

The EEBUS, OCPP and SEMP services are started by default, even if none of your devices use them.
If you want to keep the number of open network ports to a minimum, you can switch off each service individually.
These switches are only available as an environment variable or CLI option, not in `evcc.yaml` or in the UI.

| Service                                         | Environment variable      | CLI option        | Default port |
| ----------------------------------------------- | ------------------------- | ----------------- | ------------ |
| EEBUS                                           | `EVCC_DISABLE_EEBUS=true` | `--disable-eebus` | 4712/tcp     |
| OCPP server                                     | `EVCC_DISABLE_OCPP=true`  | `--disable-ocpp`  | 8887/tcp     |
| [SEMP](/en/integrations/sma-sunny-home-manager) | `EVCC_DISABLE_SEMP=true`  | `--disable-semp`  | 1900/udp     |

How to set them depends on your installation, see [Linux](/en/installation/linux#environment-variables) or [Docker](/en/installation/docker#compose).

Your stored settings are kept while a service is disabled.
Existing EEBUS pairings remain valid when you enable it again.

:::caution
Devices that rely on a disabled service no longer work.
If a charger in your `evcc.yaml` is affected, none of your charging points are started.
Disabling EEBUS also prevents your grid operator from sending [external limits](/en/external-limit) via EEBUS.
:::

### Structure

The configuration file contains multiple sections.
To reference between sections, devices have a `name` parameter for identification.

An example file with many parameters can be found here:
https://github.com/evcc-io/evcc/blob/master/evcc.dist.yaml

Here is an overview of the relationship between the most important parts of the
configuration:

```mermaid
graph TD;
    site("site (Zuhause)")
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

### How does evcc work? (A look into the innards)

In order for the system to function, a grid meter (`grid` meter) is important.
It determines the current surplus power.
Measuring the generated power has no effect on the function in this case.
Running evcc without a grid meter is also possible, see the [FAQ](/en/faq#configuration).

The surplus power is compared with the minimum power required to charge. If
this is sufficient, the charging process is started.

The minimum power required to charge is calculated from the values `minCurrent`
and `phases`, defined per `loadpoint` (a group of colocated chargers)
See [`loadpoints`](/en/reference/configuration/loadpoints) for more
information.

For example: `phases: 1` und `minCurrent: 8`

1 (phases) x 8A (minCurrent) x 230V (mains voltage) = 1840W (minimum power required to charge)

#### Manipulation Options

Normally, the surplus power corresponds to the available charging power.
However, the available charging power can be individually adjusted using
several parameters. These are:

- Site: `residualpower`
- Site: `prioritySoc`
- Site: `bufferSoc`
- Site: `aux`
- Loadpoint: `enable: threshold`
- Loadpoint: `disable: threshold`

Please refer to the description of each respective parameter for the available
settings.

- [Site Configuration Parameters](/en/reference/configuration/site)
- [Loadpoint Configuration Parameters](/en/reference/configuration/loadpoints)

### Site

A [Site](/en/reference/configuration/site) describes the location with the existing and required devices of
the home installation and is responsible for regulating the available power.

### Charging Point

A [charging point](/en/reference/configuration/loadpoints) describes the charging infrastructure and combines
existing _Chargers_, _Vehicles_, and anything else a charging point needs.

### Chargers

[Chargers](/en/reference/configuration/chargers) include a list of chargers and their properties, such as
how they are addressed.

### Meters

[Meters](/en/reference/configuration/meters) are a list of devices that measure various power flows. These
include:

- Imported, Exported power
- Solar-generated power
- Charging current of EV (if the charger does not support this directly)
- Power flow of home battery(ies)

### Curtailers

[Curtailers](/en/reference/configuration/curtailers) are devices that only limit the grid export of the solar
system on request of the grid operator (§ 9 EEG), e.g. the SMA Sunny Home Manager 2.0 or the leader
inverter of a system with several inverters.

### Vehicles

To limit the charge level of EVs to a specific level, you can specify
the existing [vehicles](/en/reference/configuration/vehicles) and online access data here.

### HEMS

evcc can forward the charging points and their charging currents to another
[Home Energy Management System (HEMS)](/en/reference/configuration/hems) so that it can use this
information, for example, to control the home battery.

### Messaging

In this section, you can define events for which you want to be informed. A
variety of different systems are supported for message delivery.

[More information](/en/reference/configuration/messaging)
