---
title: "evcc"
---

evcc - smart charging

```
evcc [flags]
```

## Options

```
  -c, --config string                     Config file (default "~/evcc.yaml" or "/etc/evcc.yaml")
      --custom-brand string               Custom brand name shown in the UI
      --custom-css string                 Additional user-defined CSS file for custom styling. No compatibility guarantees.
      --custom-email string               Support email address shown in the UI
      --custom-ext-port string            Port of a local web service proxied at /ext/, also via remote access. The service is reached via HTTP on 127.0.0.1 and shares the evcc origin: it receives the logged-in user's session, and its cookies and headers apply to the whole origin. Only use trusted services, their login must be cookie or form based.
      --custom-ext-title string           Title of the more menu entry linking to the custom-ext-port service
      --custom-icon string                Custom app icon file (png, square, 512x512 recommended) used for browser tab, home screen and app install.
      --custom-logo-dark string           Custom dark-mode logo file (svg, png) replacing the evcc logo in the UI. Requires custom-logo-light.
      --custom-logo-light string          Custom light-mode logo file (svg, png) replacing the evcc logo in the UI. Requires custom-logo-dark.
      --custom-phone string               Support phone number shown in the UI
      --custom-theme string               Default UI theme (auto, light, dark). Users can override in the UI.
      --custom-website string             Custom website URL shown in the UI
      --database string                   Database location (default "~/.evcc/evcc.db")
      --demo[=true|false]                 Enter demo mode. Disables auth, config ui and restart. Data is kept in memory unless --database is specified
      --disable-auth[=true|false]         Disable authentication (dangerous)
      --disable-eebus[=true|false]        Disable EEBUS service
      --disable-ocpp[=true|false]         Disable OCPP service
      --disable-onboarding[=true|false]   Skip the setup wizard and checklist
      --disable-semp[=true|false]         Disable SEMP server for SMA Home Manager
  -h, --help[=true|false]                 Help
      --ignore-db[=true|false]            Run command ignoring service database
  -l, --log string                        Log level (fatal, error, warn, info, debug, trace) (default "info")
      --log-headers[=true|false]          Log headers
      --metrics[=true|false]              Expose metrics
      --profile[=true|false]              Expose pprof profiles
      --template string                   Add custom template file (debug only)
      --template-type string              Custom template type (charger, meter, tariff, vehicle) (debug only)
```

## See also

- [evcc cache](/en/reference/cli/evcc_cache) - Manage cache entries
- [evcc charger](/en/reference/cli/evcc_charger) - Query configured chargers
- [evcc checkconfig](/en/reference/cli/evcc_checkconfig) - Check config file for errors
- [evcc completion](/en/reference/cli/evcc_completion) - Generate the autocompletion script for the specified shell
- [evcc config](/en/reference/cli/evcc_config) - Dump database configuration
- [evcc detect](/en/reference/cli/evcc_detect) - Auto-detect compatible hardware
- [evcc device](/en/reference/cli/evcc_device) - Query database-configured devices (debug only)
- [evcc discovery](/en/reference/cli/evcc_discovery) - Scan the local network for devices
- [evcc discuss](/en/reference/cli/evcc_discuss) - Request support at Github Discussions (https://github.com/evcc-io/evcc/discussions/categories/erste-hilfe)
- [evcc dump](/en/reference/cli/evcc_dump) - Dump configuration
- [evcc easee-ocpp](/en/reference/cli/evcc_easee-ocpp) - Manage Easee local OCPP configuration
- [evcc meter](/en/reference/cli/evcc_meter) - Query configured meters
- [evcc metrics](/en/reference/cli/evcc_metrics) - Inspect stored energy metrics
- [evcc migrate](/en/reference/cli/evcc_migrate) - Migrate yaml to database (deprecated), reset only
- [evcc password](/en/reference/cli/evcc_password) - Password administration
- [evcc settings](/en/reference/cli/evcc_settings) - Manage configuration settings
- [evcc sponsor](/en/reference/cli/evcc_sponsor) - Validate sponsor token
- [evcc sunspec](/en/reference/cli/evcc_sunspec) - Dump SunSpec model information
- [evcc tariff](/en/reference/cli/evcc_tariff) - Query configured tariff
- [evcc token](/en/reference/cli/evcc_token) - Generate token credentials
- [evcc vehicle](/en/reference/cli/evcc_vehicle) - Query configured vehicles
