<div align="center">
  <img src="Frontend/public/images/kawatch-logo.png" alt="KaWatch Official Logo" width="180" />
  <h1>KaWatch — Multimodal Rockfall AI</h1>
  <p><strong>Slope Safety OS &amp; Real-Time Open-Pit Hazard Intelligence for India's Mining Belts</strong></p>

  <p>
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" /></a>
    <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 7" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" /></a>
    <a href="https://threejs.org/"><img src="https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" /></a>
    <a href="https://leafletjs.com/"><img src="https://img.shields.io/badge/Leaflet_GIS-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet GIS" /></a>
  </p>
  <p>
    <a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" /></a>
    <a href="https://pytorch.org/"><img src="https://img.shields.io/badge/PyTorch_2.2+-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white" alt="PyTorch" /></a>
    <a href="https://scikit-learn.org/"><img src="https://img.shields.io/badge/Scikit--Learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white" alt="Scikit-Learn" /></a>
    <a href="https://open-meteo.com/"><img src="https://img.shields.io/badge/Open--Meteo_API-0284C7?style=for-the-badge&logo=icloud&logoColor=white" alt="Open-Meteo API" /></a>
    <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python_3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.10+" /></a>
  </p>
</div>

**KaWatch** is an end-to-end **Rockfall & Slope Stability Monitoring Platform** engineered for geotechnical hazard assessment across India's major open-pit mining regions. It combines an industrial command dashboard, OpenStreetMap quarry-perimeter GIS maps with Esri satellite overlays, live per-pit Open-Meteo weather & runoff forecasting, interactive Three.js 3D `.PLY` point-cloud inspection, a GPU-accelerated FastAPI inference service running our **4-Modality Vision Transformer (`HighCapacityMultimodalTransformer` + `Swin-T`)**, **Surface-Grounded Grad-CAM XAI (`ResNet-18 Layer4`)**, and a classical **Random Forest** baseline.

---

## Key AI & Engineering Capabilities

- **4-Modality Vision Transformer (`HighCapacityMultimodalTransformer`)**:
  - Fuses **3D PLY vertex geometry** (`z_relief`, `z_std`, `z_skew`), **Swin-T (`swin_t`) heightmap tokens** (`768-d`), **Polar shear contour tokens** (`768-d`), and **cyclical geotechnical slope features** (`Height`, `Roughness`, `Slope_Angle`, `Overhang_Ratio`, `Joint_Density`, `sin(PAP)`, `cos(PAP)`, `PAP_spread`).
  - Trained under strict **60% / 40% stratified holdout** (`186` train / `124` test across `310` matched Libo & Narvik joint patches) with **Random Erase**, **Modality Dropout**, **MixUp**, and **CutMix**.
  - **Verified Benchmarks**: **`95.97%`** checkpoint test accuracy (`119/124`, Micro-AUC `0.9946`) / **`94.35%`** notebook benchmark (`+15.32%` over the `79.03%` ResNet-18 CNN baseline) using **`183,363` parameters** (`0.50 MFLOPs`).
- **Surface-Grounded Multimodal Grad-CAM (`100.0%` TIF Localization)**:
  - Masks out white scanner margins and coordinate ticks via rock surface domain mask `M_rock` and stereonet disk mask `M_polar_disk`, achieving **`124/124 (100.00%)`** TIF Pointing Game accuracy and **`246/248 (99.19%)`** composite accuracy.
- **Interactive 3D LiDAR Point Cloud Viewer**:
  - Renders binary and ASCII `.ply` rock joint meshes (`40,401` vertices) in Three.js (`@react-three/fiber`) with elevation gradients and one-click forwarding into live Transformer inference.
- **Geo-Verified Indian Open-Pit GIS & Crew Safety**:
  - Tracks **8 OpenStreetMap `landuse=quarry`-verified Indian open-pit mines** with perimeter polygons, `fitBounds` framing, **Satellite / Topographic / Street** base layers, an **All-India Portfolio View**, synced crew GPS pins inside pit benches, and evacuation dispatch alerts.
- **Live Open-Meteo Weather & Slope Runoff Advisory**:
  - Streams current temperature, rainfall, wind speed/gusts, humidity, surface pressure, **Next 24h (3-hour steps)**, and **3-Day Outlook** per active pit coordinate with automated slope runoff advisories, loading states, and error retry handling.

---

## Monitored Indian Open-Pit Mining Regions

All coordinates, perimeter polygons (`boundary`), bench risk markers, and worker positions in [`indiaMinesData.js`](Frontend/src/lib/indiaMinesData.js) are anchored to OpenStreetMap `landuse=quarry` extents:

| Mine Key | Region & Pit Site | State | Operator / Belt | Commodity | WGS-84 Center | Mean Dip | Pit Depth |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `jharia` *(default)* | **Jharia Coalfield (Muraidih OCP)** | Jharkhand | BCCL (Area I — Muraidih OCP) | Coking Coal | `23.7955° N, 86.2398° E` | `52.4°` | `165 m` |
| `gevra` | **Korba Coalfield (Gevra Mega OCP)** | Chhattisgarh | SECL (Korba Coalfield) | Thermal Coal | `22.3346° N, 82.5861° E` | `44.8°` | `240 m` |
| `singrauli` | **Singrauli Coalfield (Nigahi OCP)** | Madhya Pradesh | NCL (Moher Sub-Basin) | Thermal Coal | `24.1501° N, 82.6195° E` | `48.2°` | `210 m` |
| `talcher` | **Talcher Coalfield (Lingaraj OCP)** | Odisha | MCL (Angul Coalfield) | Thermal Coal | `20.9617° N, 85.1812° E` | `43.5°` | `140 m` |
| `joda` | **Singhbhum Belt (Joda East Iron Mine)** | Odisha | Singhbhum–Keonjhar Iron Belt | Iron Ore | `22.0079° N, 85.4365° E` | `56.1°` | `195 m` |
| `agucha` | **Rampura Agucha Open Pit** | Rajasthan | Bhilwara Crystalline Belt | Lead–Zinc | `25.8425° N, 74.7467° E` | `58.9°` | `370 m` |
| `malanjkhand` | **Malanjkhand Copper Open Pit** | Madhya Pradesh | Balaghat Granitic Reef Complex | Copper Ore | `22.0093° N, 80.7115° E` | `54.7°` | `250 m` |
| `neyveli` | **Neyveli Lignite Open-Cast Mine-I** | Tamil Nadu | NLCIL (Cuddalore Basin) | Lignite | `11.5597° N, 79.5066° E` | `38.6°` | `115 m` |

---

## Live Weather & Slope Runoff Advisories

Implemented in [`weather.js`](Frontend/src/lib/weather.js) and [`WeatherForecastPanel.jsx`](Frontend/src/components/panels/WeatherForecastPanel.jsx) using the CORS-enabled **Open-Meteo** API (`10s` `AbortController` timeout + `5`-minute in-memory cache per mine in [`mineContext.jsx`](Frontend/src/lib/mineContext.jsx)):

- **Current Metrics**: Temperature (`°C`) & feels-like, direct rain & precipitation (`mm`), 10 m wind speed & gusts (`km/h`), relative humidity (`%`), surface pressure (`hPa`), and WMO weather condition codes (`decodeWmoCode`).
- **Short-Term Forecast Views**: Switch between **Next 24h (8 × 3-hour steps)** and **3-Day Outlook** (`Today`, `Tomorrow`, `+2d`).
- **Automated Geotechnical Advisories**:
  - **High Pore-Pressure & Runoff Watch**: Current precipitation `>= 5 mm`, 24h total `>= 20 mm`, or peak 24h rain probability `>= 75%`.
  - **Moderate Weather Caution**: Current precipitation `>= 0.5 mm`, 24h total `>= 4 mm`, peak probability `>= 40%`, or wind speed `>= 30 km/h`.
  - **Stable Meteorological Window**: Dry pit conditions within standard monitoring limits.

---

## Architecture Diagram

```mermaid
flowchart TD
    subgraph Frontend["Frontend Dashboard (React 19 + Vite)"]
        OV["Overview, Risk Matrix & Alerts"]
        GIS["Leaflet Pit Polygons & Worker GPS"]
        WX["Weather & Forecast Panels"]
        PR["Multimodal AI & Classical Predictor"]
        VS["Grad-CAM Vision XAI & 3D PLY Viewer"]
    end

    subgraph External["External Geospatial & Weather Services"]
        TILES["Esri Satellite / OSM / Topo Tiles"]
        OM["Open-Meteo Forecast API"]
    end

    subgraph API["FastAPI Microservice (Backend/main.py)"]
        MM["POST /api/predict/multimodal"]
        UP["POST /upload_and_predict/"]
        CL["POST /predict"]
        SM["GET /api/multimodal/samples"]
    end

    subgraph Engine["PyTorch & ML Inference Suite"]
        SW["Swin-T (768-d) + Multimodal Transformer"]
        GC["ResNet-18 Layer-4 Surface-Grounded Grad-CAM"]
        RF["Scikit-Learn Random Forest (my_model.pkl)"]
    end

    OV --> GIS
    OV --> WX
    GIS -->|Quarry FitBounds & Layers| TILES
    WX -->|WGS-84 Current + 24h/3d| OM
    PR -->|4-Modality Inference| MM
    PR -->|10 Slope Parameters| CL
    VS -->|TIF/PNG Scan| UP
    VS -->|Curated .PLY & Scans| SM
    MM --> SW
    MM --> GC
    UP --> GC
    CL --> RF
```

---

## Repository Structure

```text
KaWatch/
├── Backend/
│   ├── main.py                  # FastAPI server (Transformer, Grad-CAM, RF)
│   ├── run.py                   # Uvicorn launcher (127.0.0.1:8000)
│   ├── requirements.txt         # FastAPI, PyTorch (>=2.2), Scikit-Learn deps
│   ├── models/
│   │   ├── multimodal_transformer_rockfall.pth  # Transformer state_dict (0.71 MB)
│   │   ├── multimodal_inference_bundle.pt       # Weights + scalers + metrics
│   │   └── cnn_gradcam_fp16.pt                  # ResNet-18 Grad-CAM FP16 (43.0 MB)
│   ├── samples/                 # 6 curated Libo/Narvik sets + catalog.json
│   ├── my_model.pkl             # Active 10-feature Random Forest model
│   ├── slope_model.pkl          # Standalone archived Random Forest pickle
│   ├── best_densenet121.h5      # Optional legacy Keras DenseNet-121 weights
│   ├── uploads/                 # Uploaded .ply & image scans
│   └── outputs/                 # Generated Grad-CAM & output overlays
├── Frontend/
│   ├── public/
│   │   ├── favicon.png          # Rounded KaWatch crest favicon
│   │   └── images/              # kawatch-logo/mark, hero-banner, pit-drill-ops
│   ├── src/
│   │   ├── App.jsx              # Root shell & React Router routes
│   │   ├── index.css            # Tailwind base & HSL semantic theme tokens
│   │   ├── lib/                 # api.js, indiaMinesData.js, weather.js,
│   │   │                        # mineContext.jsx, tiffHelper.js, mock.js, ws.js
│   │   ├── components/
│   │   │   ├── common/          # KaWatchLogo.jsx, MetricTile.jsx
│   │   │   ├── layout/          # Header.jsx, Sidebar.jsx
│   │   │   ├── panels/          # Heatmap, WeatherForecastPanel, Environment,
│   │   │   │                    # StatusPanel, AlertsPanel, Predictions, AIStatus
│   │   │   └── ui/              # Radix/Shadcn primitives (Dialog, Dropdown, etc.)
│   │   └── routes/              # Overview, Monitoring, RiskAssessment, Prediction,
│   │                            # WorkerTracker, DeployModel, image, Alerts, SystemHealth
│   ├── index.html               # App entry HTML & webfont links
│   ├── package.json             # React 19, Vite 7, Three.js, Leaflet, Recharts
│   ├── tailwind.config.js       # Theme palette & Tailwind plugins
│   ├── vite.config.js           # Vite dev server & FastAPI proxy config
│   └── README.md                # Frontend quickstart note
├── .gitignore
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
*Starts the FastAPI server at `http://127.0.0.1:8000` (Swagger UI at `/docs`, health status at `/api/health`).*

### 2. Frontend Setup (React 19 + Vite)
```bash
cd Frontend
npm install
npm run dev
```
*Runs locally at `http://127.0.0.1:5173` with Vite proxy rules in [`vite.config.js`](Frontend/vite.config.js) forwarding `/api`, `/predict`, `/upload_and_predict`, `/samples`, `/files`, and `/outputs` to `http://127.0.0.1:8000`.*

---

## API Summary

- `GET /health` & `GET /api/health` — GPU/CUDA availability, loaded model status (`transformer_loaded`, `cnn_gradcam_loaded`, `densenet_loaded`, `classical_loaded`), architecture specs, and benchmark metrics.
- `GET /api/multimodal/samples` & `GET /api/samples` — Returns the 6 curated `Libo` and `Narvik` 4-modality field specimens alongside `.ply`/image catalog listings.
- `POST /api/predict/multimodal` — Runs 4-modality Transformer inference (`.ply` + TIF heightmap + Polar shear + 7 raw slope features) and returns calibrated class probabilities, 3D vertex statistics, and Surface-Grounded Grad-CAM PNG overlays.
- `POST /upload_and_predict/` — Classifies `.tif`/`.tiff`/`.png`/`.jpg` rock scans and returns Surface-Grounded Grad-CAM localization maps.
- `POST /predict` — Evaluates 10 numerical slope parameters with the loaded Scikit-Learn Random Forest model (`my_model.pkl`), with client-side empirical fallback if offline.
- `POST /upload` & `GET /files/{filename}` — Stores uploaded `.ply`/image artifacts and serves static preview URLs (`/files`, `/outputs`, `/samples`).

---

## Contributors & Key Contributions

- **[Abhiroop Mukherjee](https://github.com/Abhiroop001)** — *AI/ML Architect & Full-Stack Integration Engineer*: 4-Modality Vision Transformer (`95.97%` verified checkpoint accuracy), Surface-Grounded Grad-CAM (`100.0%` TIF Pointing Game), FastAPI inference service, OSM Indian pit GIS geometry, Open-Meteo weather integration, and KaWatch dashboard redesign.
- **[Anirban Sil](https://github.com/Anirban-Sil)** — *Frontend & Geospatial/3D Visualization Engineer*: React 19 + Vite foundation, Three.js `.PLY` terrain viewer, Leaflet GIS integration, Recharts telemetry panels, and initial dashboard routes.
- **[Ankur Banerjee](https://github.com/ankur-ban)** — *Documentation Contributor*: Early repository README documentation updates (`cec092d`).

---

## License

Intended for distribution under the MIT License *(note: no standalone `LICENSE` file is currently present in the repository root)*.
