# Global Climate Analytics

A 70-year global weather trend analysis platform built on NOAA GHCND data. The project consists of a PySpark data processing pipeline (running on Google Cloud Dataproc / GCS) and a browser-based visualization frontend.

---

## Project Structure

```
.
├── climate-data2/
│   └── code/                  # PySpark data pipeline scripts
│       ├── clean.py           # Ingest and clean raw NOAA GHCND CSV data
│       ├── city_lookup.py     # Build city → station ID lookup table
│       ├── trend_analysis.py  # Compute yearly climate trends per station
│       ├── extreme_events.py  # Detect and summarize extreme weather events
│       ├── convert_yearly_format1.py   # Convert JSONL → JSON array (yearly)
│       └── convert_extreme_format1.py  # Convert JSONL → JSON array (extreme)
│
└── climate-web-group6/        # Frontend web application
    ├── index.html             # Main page
    ├── main.js                # Application logic and city autocomplete
    ├── chart_yearly.js        # Yearly trend charts (temperature, precipitation, snowfall)
    ├── chart_extreme.js       # Extreme weather events chart
    └── style.css              # Styles
```

---

## Data Pipeline

All pipeline scripts run on **Google Cloud Dataproc** and read/write data from **Google Cloud Storage** (`gs://climate-data2/`).

### Input

- `gs://climate-data2/noaa_years/*.csv.gz` — Raw NOAA GHCND daily observation files
- `gs://climate-data2/stations/ghcnd-stations.txt` — Station metadata (coordinates, name)

### Pipeline Steps

| Step | Script | Description |
|------|--------|-------------|
| 1 | `clean.py` | Parse raw GHCND CSVs, filter invalid values, aggregate daily observations (TMAX, TMIN, TAVG, PRCP, SNOW, SNWD) per station, join with station coordinates. Output: `output/cleaned_data` (Parquet). |
| 2 | `city_lookup.py` | Build a JSON lookup mapping city names to their station IDs. Output: `output/cities_lookup.json`. |
| 3 | `trend_analysis.py` | Compute per-station yearly averages for temperature and precipitation. Output: `output/yearly_trends` (JSONL). |
| 4 | `extreme_events.py` | Identify extreme events (heat days >40°C, cold days <-20°C, heavy rain >25 mm, heavy snow >40 mm, temperature spikes ≥10°C/day). Aggregate counts per station/year. Output: `output/extreme_summary` (JSONL). |
| 5 | `convert_yearly_format1.py` | Convert JSONL yearly output to a single JSON array for the frontend. |
| 6 | `convert_extreme_format1.py` | Convert JSONL extreme output to a single JSON array for the frontend. |

### Output Files (served via GCS)

| File | Description |
|------|-------------|
| `gs://climate-web-group6/cities_lookup.json` | City → station ID mapping |
| `gs://climate-web-group6/yearly.json` | Yearly climate trends |
| `gs://climate-web-group6/extreme1.json` | Extreme weather event summaries |

---

## Frontend

The web app is a static single-page application hosted on GCS (`gs://climate-web-group6/`). It uses **Plotly.js** for interactive charts and loads pre-processed JSON data directly from GCS.

### Features

- **City search with autocomplete** — search and compare up to two cities simultaneously
- **Yearly Trends tab** — line/bar charts for yearly max/min temperature, precipitation, and snowfall
- **Extreme Events tab** — time-series chart of total extreme weather days (heat, cold, heavy rain, temperature spikes) per year

### Running Locally

The frontend fetches data from public GCS URLs. Open `index.html` directly in a browser, or serve it with any static file server:

```bash
# Python
python -m http.server 8080
```

Then visit `http://localhost:8080/climate-web-group6/index.html`.

> Note: Data files (`cities_lookup.json`, `yearly.json`, `extreme1.json`) are fetched from `storage.googleapis.com/climate-web-group6/`. The app requires an internet connection to load data and CSS/JS assets.

---

## Dependencies

### Data Pipeline

- Python 3.x
- Apache Spark / PySpark (tested on Google Cloud Dataproc)
- `gsutil` (Google Cloud SDK) for file transfers

### Frontend

- [Plotly.js](https://plotly.com/javascript/) (loaded from CDN)
- [Inter & Playfair Display](https://fonts.google.com/) fonts (loaded from Google Fonts)
- No build step required — pure HTML/CSS/JavaScript

---

## Data Source

Weather data is sourced from the **NOAA Global Historical Climatology Network Daily (GHCND)** dataset, covering approximately 70 years of global station observations.
