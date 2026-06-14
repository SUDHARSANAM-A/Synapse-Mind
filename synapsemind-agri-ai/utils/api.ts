export async function predictDisease(image: File) {
  const formData = new FormData();
  formData.append("image", image);

  const res = await fetch("http://127.0.0.1:5000/predict", {
    method: "POST",
    body: formData,
  });

  return res.json();
}

export async function chatWithBot(message: string) {
  const res = await fetch("http://127.0.0.1:5000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  return res.json();
}

const COPILOT_BASE_URL = "http://127.0.0.1:8001";

export async function getFarmHealthScore() {
  const res = await fetch(`${COPILOT_BASE_URL}/farm-health-score`);
  return res.json();
}

export async function getFarmCopilotRecommendation(data: { temperature: number; humidity: number; rainfall: number; crop_type: string; soil_moisture?: number }) {
  const res = await fetch(`${COPILOT_BASE_URL}/farm-copilot-recommendation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getIrrigationAdvisor(data: { soil_moisture: number; crop_type: string; temperature: number; rainfall_forecast: number }) {
  const res = await fetch(`${COPILOT_BASE_URL}/irrigation-advisor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getPestRiskPrediction(data: { temperature: number; humidity: number; rainfall: number; crop_type: string }) {
  const res = await fetch(`${COPILOT_BASE_URL}/pest-risk-prediction`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}
