from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import random
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Farm Copilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class FarmData(BaseModel):
    temperature: float
    humidity: float
    rainfall: float
    crop_type: str
    soil_moisture: Optional[float] = None

class IrrigationData(BaseModel):
    soil_moisture: float
    crop_type: str
    temperature: float
    rainfall_forecast: float

@app.get("/farm-health-score")
def get_farm_health_score():
    score = random.randint(65, 98)
    return {
        "score": score,
        "details": {
            "crop_suitability": random.randint(70, 100),
            "disease_risk": random.randint(5, 30),
            "weather_risk": random.randint(10, 40),
            "yield_confidence": random.randint(60, 95)
        }
    }

@app.post("/farm-copilot-recommendation")
def get_recommendation(data: FarmData):
    recommendations = []
    
    if data.rainfall < 10 and (data.soil_moisture is None or data.soil_moisture < 30):
        recommendations.append("Irrigate field today due to low moisture and rainfall.")
    else:
        recommendations.append("Hold off irrigation; sufficient moisture expected.")

    if data.humidity > 70 and data.temperature > 25:
        recommendations.append("High disease risk detected. Monitor crops closely.")
    
    if data.temperature > 35:
        recommendations.append("Heat stress warning. Delay fertilizer application.")
    elif data.temperature < 15:
        recommendations.append("Cold temperatures may slow growth.")
    else:
        recommendations.append("Optimal conditions for fertilizer application.")

    return {"recommendations": recommendations}

@app.post("/irrigation-advisor")
def get_irrigation_advisor(data: IrrigationData):
    if data.soil_moisture < 40 and data.rainfall_forecast < 5:
        water_req = "High (approx. 5-7 liters/sqm)"
        schedule = "Immediate irrigation recommended (early morning or evening)."
    elif data.soil_moisture >= 40 and data.soil_moisture < 60 and data.rainfall_forecast < 10:
        water_req = "Moderate (approx. 2-4 liters/sqm)"
        schedule = "Irrigate within 2-3 days."
    else:
        water_req = "Low (0 liters/sqm)"
        schedule = "No irrigation needed currently."

    return {
        "water_requirement": water_req,
        "irrigation_schedule": schedule
    }

@app.post("/pest-risk-prediction")
def get_pest_risk(data: FarmData):
    risk_score = 0
    if data.temperature > 25: risk_score += 1
    if data.humidity > 75: risk_score += 2
    if data.rainfall > 50: risk_score += 1

    if risk_score >= 3:
        risk_level = "High"
    elif risk_score >= 1:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    return {
        "pest_risk": risk_level,
        "details": f"Based on temp {data.temperature}C, humidity {data.humidity}%, rainfall {data.rainfall}mm"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
