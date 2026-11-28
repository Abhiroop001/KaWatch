<p align="center">
  <img src="Frontend/public/images/kawatch-logo.png" alt="KaWatch Official Logo" width="210" />
</p>

# KaWatch — Multimodal Rockfall AI & Slope Safety Command

[![React 19](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet_GIS-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch_2.6-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)

**KaWatch** is an end-to-end, real-time **Rockfall & Slope Stability Monitoring System** designed for geotechnical hazard assessment in open-pit and steep highwall mining operations. It combines a high-contrast industrial telemetry dashboard, interactive Three.js 3D `.PLY` point-cloud inspection, dynamic Leaflet GIS hazard mapping, a GPU-accelerated FastAPI microservice, our **4-Modality Vision Transformer (`HighCapacityMultimodalTransformer` + `Swin-T`)**, **Surface-Grounded Grad-CAM XAI (`ResNet-18 Layer4`)**, and a classical **Random Forest** predictor.

---

## Key AI & Engineering Capabilities

- **4-Modality Vision Transformer (`HighCapacityMultimodalTransformer`)**:
  - Fuses **3D PLY vertex geometry** (`z_relief`, `z_std`, `z_skew`), **Swin-T (`swin_t`) heightmap tokens** (`768-d`), **Polar shear contour tokens** (`768-d`), and **cyclical geotechnical slope features** (`Height`, `Roughness`, `Slope_Angle`, `Overhang_Ratio`, `Joint_Density`, `sin(PAP)`, `cos(PAP)`, `PAP_spread`).
  - Trained under strict **60% / 40% stratified holdout** (`186` train / `124` test across `310` matched Libo & Narvik joint patches) with **Random Erase**, **Modality Dropout**, **MixUp**, and **CutMix**.
  - **Benchmarks**: **`95.97%`** verified checkpoint accuracy (`119/124`, Micro-AUC `0.9946`) / **`94.35%`** notebook benchmark (`+15.32%` over the `79.03%` ResNet-18 CNN baseline) using only **`183,363` parameters (`0.50 MFLOPs`)**.
- **Surface-Grounded Multimodal Grad-CAM (`100.0%` TIF Surface Localization)**:
  - Isolates physical rock specimen geometry $M_{\text{rock}}$ and polar stereonet disk $M_{\text{polar\_disk}}$ cleanly from white scanner borders and coordinate tick labels, achieving **`124/124 (100.00%)`** TIF Pointing Game hit accuracy and **`246/248 (99.19%)`** composite accuracy.
- **Interactive 3D LiDAR Point Cloud Viewer**:
  - Stream and inspect real `.ply` scans (`Libo` & `Narvik` 40,401-vertex meshes) in Three.js (`@react-three/fiber`) with elevation gradient mapping and one-click routing into live Transformer inference.
- **Geo-Verified Indian Open-Pit GIS & Worker Safety Tracking**:
  - Switch across **8 verified OpenStreetMap open-pit mining regions in India** — **Jharia (Muraidih OCP)**, **Korba (Gevra Mega OCP)**, **Singrauli (Nigahi OCP)**, **Talcher (Lingaraj OCP)**, **Joda East Iron Mine**, **Rampura Agucha Open Pit**, **Malanjkhand Copper Open Pit**, and **Neyveli Lignite Mine-I** — complete with quarry polygons, Satellite / Topographic / OSM layer switching, all-India view, crew GPS tracking, and evacuation sirens.
- **Live Open-Meteo Weather & Slope Runoff Forecast**:
  - Dynamically queries real-time temperature, precipitation/rainfall, wind speed/gusts, humidity, and barometric pressure for each active Indian mine's WGS-84 coordinates, alongside an interactive **Next 24h (3-hour step)** and **3-Day Outlook** with slope pore-pressure advisories, loading skeletons, and error retry handling.

---

## Architecture Diagram

```mermaid
flowchart TD
    subgraph Frontend["Frontend Dashboard (React 19 + Vite)"]
        OV["Overview Hero & Diagonal Telemetry Carousel"]
        PR["Multimodal Transformer AI + Surface-Grounded Grad-CAM"]
        VS["Grad-CAM Vision XAI Classifier"]
        PC["Three.js 3D .PLY LiDAR Viewer"]
        GIS["Leaflet Mine GIS & Worker Safety"]
    end

    subgraph API["FastAPI Microservice (Backend/main.py)"]
        MM["POST /api/predict/multimodal"]
        UP["POST /upload_and_predict/"]
        CL["POST /predict"]
        SM["GET /api/multimodal/samples"]
    end

    subgraph Engine["PyTorch & ML Inference Suite"]
        SW["Swin-T 768-d Visual Encoder + HighCapacityMultimodalTransformer"]
        GC["ResNet-18 Layer-4 Surface-Grounded Grad-CAM Renderer"]
        RF["Scikit-Learn Random Forest (my_model.pkl)"]
    end

    PR -->|4-Modality Upload / Specimen ID| MM
    VS -->|TIF / PNG Image Upload| UP
    PR -->|10 Geotechnical Params| CL
    PC -->|Fetch .PLY Mesh| SM
    MM --> SW --> GC
    UP --> GC
    CL --> RF
```

---

## Repository Structure

```text
KaWatch/
├── Backend/
│   ├── main.py                              # FastAPI server (Transformer, Grad-CAM, RF, PLY parser)
│   ├── run.py                               # Uvicorn server launcher
│   ├── requirements.txt                     # Python backend dependencies
│   ├── models/
│   │   ├── multimodal_transformer_rockfall.pth  # Pure Transformer state_dict (0.71 MB)
│   │   ├── multimodal_inference_bundle.pt   # Weights + scalers + config + benchmarks (0.72 MB)
│   │   └── cnn_gradcam_fp16.pt              # ResNet-18 Surface-Grounded Grad-CAM weights (43.0 MB)
│   ├── samples/                             # 6 curated Libo & Narvik specimen packages (.ply + _tif.png + _polar.png + catalog.json)
│   ├── my_model.pkl                         # Classical 10-feature Random Forest model
│   ├── slope_model.pkl                      # 9-feature Random Forest model
│   ├── best_densenet121.h5                  # Optional legacy Keras DenseNet-121 checkpoint
│   ├── uploads/                             # Uploaded .ply & scan files
│   └── outputs/                             # Rendered Grad-CAM & output overlays
├── Frontend/
│   ├── public/images/                       # Clean industrial mining visual assets
│   ├── public/favicon.svg                   # Custom KaWatch SVG crest
│   ├── src/
│   │   ├── lib/                             # api.js, mineContext.jsx, tiffHelper.js, mock.js, ws.js
│   │   ├── components/                      # Header, Sidebar, KaWatchLogo, Heatmap, AlertsPanel, Predictions, UI primitives
│   │   └── routes/                          # Overview, Prediction, DeployModel, image (3D PLY), Monitoring, RiskAssessment, WorkerTracker, Alerts, SystemHealth
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Setup & Local Execution

### 1. Backend Setup (FastAPI + PyTorch GPU/CPU)
```bash
cd Backend
pip install -r requirements.txt
python run.py
```
*Starts API at `http://127.0.0.1:8000` (Swagger UI at `/docs`, health check at `/api/health`).*

### 2. Frontend Setup (React 19 + Vite)
```bash
cd Frontend
npm install
npm run dev
```
*Runs locally on `http://127.0.0.1:5173` with Vite proxy preconfigured for `/api`, `/predict`, `/upload_and_predict`, `/samples`, `/files`, and `/outputs`.*

---

## API Summary (`http://127.0.0.1:8000`)

- `GET /api/health` — Live GPU/CPU status, loaded models (`transformer_loaded`, `cnn_gradcam_loaded`, `classical_loaded`), and verified benchmark metrics.
- `GET /api/multimodal/samples` — Returns 6 real `Libo` and `Narvik` 4-modality field specimens with preview URLs and geotechnical features.
- `POST /api/predict/multimodal` — Runs 4-modality Transformer inference (`.ply` + TIF heightmap + Polar shear + physical features) and returns calibrated class probabilities, 3D PLY metrics, and Surface-Grounded Grad-CAM PNG overlays.
- `POST /upload_and_predict/` — Classifies `.tif/.tiff/.png/.jpg` rock scans and returns Surface-Grounded Grad-CAM heatmaps.
- `POST /predict` — Classical 10-feature Random Forest geotechnical predictor (`my_model.pkl`).

---

## Contributors & Key Contributions

- **[Anirban Sil](https://github.com/Anirban-Sil)** — *Frontend & Geospatial/3D Visualization Engineer*: React 19 + Vite UI foundation, Three.js `.PLY` viewer, Leaflet GIS integration, Recharts analytics panels.
- **[Abhiroop Mukherjee](https://github.com/Abhiroop001)** — *AI/ML Architect & Full-Stack Integration Engineer*: 4-Modality Vision Transformer (`95.97%` checkpoint acc), Surface-Grounded Grad-CAM (`100%` Pointing Game), FastAPI inference microservice, KaWatch industrial dashboard redesign & full model-to-UI pipeline.

---

## License
Distributed under the MIT License.
