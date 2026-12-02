# Path B — OSM-AI-helper YOLO (Colab GPU)

Official Blueprint — do not reinvent the API:

- https://github.com/mozilla-ai/osm-ai-helper
- create_dataset / finetune_model / run_inference_point notebooks on Colab
- Docs: getting-started, step-by-step-guide, customization.md

## Secrets

- `MAPBOX_TOKEN` required (console.mapbox.com default public token)
- `HF_TOKEN` optional write token

## Install

```
%pip install --quiet git+https://github.com/mozilla-ai/osm-ai-helper.git
%pip install --quiet ultralytics
```

## Areas (must NOT geographically overlap)

Preferred: `TRAIN_AREA = "Chad"`, `VAL_AREA = "South Sudan"`.
If Overpass times out: train Abéché / Nyala / Geneina / El Fasher; val Khartoum / Kosti / Port Sudan.
Never mix train/val tiles from the same city.

## Six class jobs

| id | name | selector | discard | zoom |
|----|------|----------|---------|------|
| 0 | aerodrome | aeroway=aerodrome | {} | 16 |
| 1 | helipad | aeroway=helipad | {} | 18 |
| 2 | military_landuse | landuse=military | {} | 16 |
| 3 | storage_tank | man_made=storage_tank | {} | 18 |
| 4 | warehouse_yard | industrial=warehouse | location=indoor | 17 |
| 5 | apron | aeroway=apron | {} | 17 |

Merge into `datasets/yolo_dataset.yaml` with `nc: 6`. If a class has &lt; 30 tiles, warn and keep going — do not invent boxes.

## Finetune (copy Blueprint hyperparameters)

```python
from ultralytics import YOLO
yolo = YOLO("yolo11m.pt")
yolo.train(
    data="datasets/yolo_dataset.yaml",
    patience=3, imgsz=512, scale=0.0, flipud=0.5, translate=0.0,
    cos_lr=True, exist_ok=True, optimizer="AdamW", lr0=0.01, epochs=10,
)
# OOM → yolo11s.pt or imgsz=384. Do not silently drop classes.
best = YOLO("runs/detect/train/weights/best.pt")
best.export(format="onnx")
```

Store `best.pt` / `best.onnx` under `/public/models/`. Sitroom does not run them yet.

## Inference smoke towns (catalog only — not strike coordinates)

El Fasher 13.63, 25.35 · Nyala 12.05, 24.88 · Geneina 13.45, 22.44 · Abéché 13.83, 20.83

Categorize polygons existing / new / missed vs OSM GT. Do not geocode “bases.” Do not name armed actors on a box.

## Does NOT supervise

burn_scar, wreck_air, wreck_bldg, tent camp, convoy, RSF, SAF, weapons, occupancy, cargo contents.
Use Path 0 / Path A / Path C HITL chips for those.
