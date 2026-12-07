# Path B ONNX weights (not wired in-browser yet)

Drop `best.onnx` / `best.pt` from the Mozilla.ai osm-ai-helper YOLO finetune here after Path B Colab.

Expected class id order (YOLO detect):

0. aerodrome
1. helipad
2. military_landuse
3. storage_tank
4. warehouse_yard
5. apron

The sitroom **does not load ONNX** until an onnxruntime-web / worker path exists.
Until then, live sweeps use Path 0 chip-model + tile heuristics only.
Do not claim YOLO is running in the browser.

Yellow “new” polygons from Blueprint inference are mapping gaps / morphology cues —
not “we found a base.” Never auto-upload to OSM.
