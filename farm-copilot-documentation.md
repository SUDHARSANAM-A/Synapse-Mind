# Farm Copilot Dashboard Documentation

## Overview
The Autonomous Farm Copilot transforms the platform into an Agentic AI Farming Assistant. It aggregates multiple data points (temperature, humidity, expected rainfall, soil moisture, crop type) and generates autonomous recommendations, irrigation schedules, and pest risk predictions in real-time.

## Architecture
The addition consists of two main parts:
1. **Frontend Module**: Integrated into the Next.js standard dashboard. Consists of a new `FarmCopilotModal` (`components/advisory-modals/farm-copilot-modal.tsx`) and an endpoint link inside `utils/api.ts`.
2. **Backend Module**: A new FastAPI application inside the `farmcopilot/` root directory (`farmcopilot/app.py`). This decoupled service prevents modifying existing flask applications and keeps the architecture highly modular and maintainable.

### Backend Endpoints (FastAPI)
The FastAPI server runs on `http://localhost:8001` and implements standard REST models.

#### `GET /farm-health-score`
Returns a generated score reflecting the farm’s overall health parameters.
```json
{
  "score": 85,
  "details": {
    "crop_suitability": 90,
    "disease_risk": 12,
    "weather_risk": 20,
    "yield_confidence": 88
  }
}
```

#### `POST /farm-copilot-recommendation`
Input schema:
```json
{
  "temperature": 28,
  "humidity": 65,
  "rainfall": 15,
  "crop_type": "rice",
  "soil_moisture": 45
}
```
Returns a list of daily actionable operations/recommendations directly based on given metric criteria.

#### `POST /irrigation-advisor`
Input schema requires `soil_moisture`, `crop_type`, `temperature`, and `rainfall_forecast`.
Output provides structured strings of `"water_requirement"` and `"irrigation_schedule"`.

#### `POST /pest-risk-prediction`
Computes an aggregate risk factor of structural pests dependent on conditions.
Returns `"pest_risk"` ("Low", "Medium", "High") with `"details"`.

## Component Documentation
### `FarmCopilotModal`
- **Location**: `synapsemind-agri-ai/components/advisory-modals/farm-copilot-modal.tsx`
- **Props**: `isOpen: boolean`, `onClose: () => void`
- **Behavior**:
  - `step="input"` state provides the entry point for environmental data simulating autonomous sensors.
  - Using Next.js best practices with parallelized promise resolution via `Promise.all` calling all 4 API endpoints simultaneously at `handlePredict()`.
  - `step="results"` state parses JSON returning beautiful reusable React `Card` and `Progress` standard elements adhering to existing generic themes.

## Installation & Running Instructions
1. **Install python packages**: 
   ```bash
   pip install fastapi uvicorn pydantic
   ```
2. **Run the FastAPI server**:
   ```bash
   cd farmcopilot
   uvicorn app:app --port 8001 --reload
   ```
3. **Run the frontend**:
   ```bash
   cd synapsemind-agri-ai
   pnpm install
   pnpm dev
   ```

## Testing Instructions
1. Complete the installation scripts to ensure ports `3000` (Next.js) and `8001` (FastAPI) are accessible.
2. Go to the dashboard: `http://localhost:3000/dashboard`
3. Click the newly added **Farm Copilot** widget.
4. Keep the default values or enter custom configurations for temperature, humidity, rainfall, etc.
5. Click **Generate AI Insights** to invoke the API parallel execution.
6. The modal will transition to the Insights screen and visually present the Health Score, Recommendations, Smart Irrigation Advisories, and Pest Risk dynamically.