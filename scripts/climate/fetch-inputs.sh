#!/usr/bin/env bash
# Descarga las entradas del compilador de clima a .cache/climate/ (GeoNames CC BY 4.0; lista de estaciones de NOAA ISD).
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p .cache/climate && cd .cache/climate
curl -fsSL -o cities15000.zip https://download.geonames.org/export/dump/cities15000.zip
unzip -o -q cities15000.zip cities15000.txt
curl -fsSL -o isd-history.csv https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv
echo "entradas listas en .cache/climate/"
