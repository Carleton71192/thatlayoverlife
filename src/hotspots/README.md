# Biodiversity hotspots layer for /the-map

`tll-hotspots-layer-v1.js` adds the 36 biodiversity hotspots as a toggle layer on The Map, for every reader.
It loads `hotspots-2016.topojson` from this same folder, so pin both through one jsDelivr commit.

## Data and license

`hotspots-2016.topojson` is derived from Conservation International, *Biodiversity Hotspots (version 2016.1)*,
https://zenodo.org/records/3261807, licensed CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).
This derived file is shared under the same license. The map shows the credit line under the layer.

Built with mapshaper 0.6 from `hotspots_2016_1.shp`:

```
mapshaper hotspots_2016_1.shp -filter 'Type=="hotspot area"' -clean \
  -each 'id=NAME.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); name=NAME' \
  -filter-fields id,name -simplify 2% weighted keep-shapes -filter-islands min-area=100km2 \
  -o hotspots-2016.topojson format=topojson quantization=5000 precision=0.001
```

## Story links

Each hotspot lists live stories set inside it. Matches were checked by testing each story's places against the
full-resolution boundaries on 15 Dec 2026. Add a new story by adding its slug to that hotspot in `H` and its
title in `T`.
