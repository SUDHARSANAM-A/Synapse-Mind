"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Brain, Droplets, ThermometerSun, Bug, CheckCircle2, TrendingUp, AlertTriangle } from "lucide-react"
import { getFarmHealthScore, getFarmCopilotRecommendation, getIrrigationAdvisor, getPestRiskPrediction } from "@/utils/api"

interface FarmCopilotModalProps {
  isOpen: boolean
  onClose: () => void
}

export function FarmCopilotModal({ isOpen, onClose }: FarmCopilotModalProps) {
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<"input" | "results">("input")
  
  const [formData, setFormData] = useState({
    temperature: 28,
    humidity: 65,
    rainfall: 15,
    soil_moisture: 45,
    crop_type: "rice"
  })

  const [healthScore, setHealthScore] = useState<any>(null)
  const [recommendations, setRecommendations] = useState<string[]>([])
  const [irrigation, setIrrigation] = useState<any>(null)
  const [pestRisk, setPestRisk] = useState<any>(null)

  const handlePredict = async () => {
    setLoading(true)
    try {
      const [scoreRes, recRes, irrRes, pestRes] = await Promise.all([
        getFarmHealthScore(),
        getFarmCopilotRecommendation(formData),
        getIrrigationAdvisor({
          soil_moisture: formData.soil_moisture,
          crop_type: formData.crop_type,
          temperature: formData.temperature,
          rainfall_forecast: formData.rainfall
        }),
        getPestRiskPrediction(formData)
      ])

      setHealthScore(scoreRes)
      setRecommendations(recRes.recommendations)
      setIrrigation(irrRes)
      setPestRisk(pestRes)
      setStep("results")
    } catch (error) {
      console.error("Error fetching copilot data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.type === "number" ? parseFloat(e.target.value) : e.target.value
    setFormData({ ...formData, [e.target.name]: value })
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[700px] h-[90vh] md:h-auto md:max-h-[90vh] flex flex-col pt-10">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Brain className="h-6 w-6 text-primary" />
            Farm Copilot
          </DialogTitle>
          <DialogDescription>
            Your autonomous AI farming assistant providing real-time operational intelligence.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-grow pr-4">
          {step === "input" ? (
            <div className="grid gap-4 py-4 mt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="temperature">Temperature (°C)</Label>
                  <Input id="temperature" name="temperature" type="number" value={formData.temperature} onChange={handleChange} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="humidity">Humidity (%)</Label>
                  <Input id="humidity" name="humidity" type="number" value={formData.humidity} onChange={handleChange} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="rainfall">Rainfall Forecast (mm)</Label>
                  <Input id="rainfall" name="rainfall" type="number" value={formData.rainfall} onChange={handleChange} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="soil_moisture">Soil Moisture (%)</Label>
                  <Input id="soil_moisture" name="soil_moisture" type="number" value={formData.soil_moisture} onChange={handleChange} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="crop_type">Active Crop</Label>
                <Input id="crop_type" name="crop_type" value={formData.crop_type} onChange={handleChange} />
              </div>

              <Button onClick={handlePredict} disabled={loading} className="w-full mt-4">
                {loading ? "Analyzing Farm Data..." : "Generate AI Insights"}
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 py-4 mt-2">
              {/* Health Score */}
              {healthScore && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex justify-between items-center">
                      Overall Farm Health
                      <span className="text-2xl text-primary font-bold">{healthScore.score}/100</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-muted-foreground">Crop Suitability</span>
                          <span>{healthScore.details.crop_suitability}%</span>
                        </div>
                        <Progress value={healthScore.details.crop_suitability} className="h-1.5" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-muted-foreground">Yield Confidence</span>
                          <span>{healthScore.details.yield_confidence}%</span>
                        </div>
                        <Progress value={healthScore.details.yield_confidence} className="h-1.5" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-muted-foreground">Disease Risk</span>
                          <span className="text-destructive">{healthScore.details.disease_risk}%</span>
                        </div>
                        <Progress value={healthScore.details.disease_risk} className="h-1.5 bg-secondary [&>div]:bg-destructive" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-muted-foreground">Weather Risk</span>
                          <span className="text-amber-500">{healthScore.details.weather_risk}%</span>
                        </div>
                        <Progress value={healthScore.details.weather_risk} className="h-1.5 bg-secondary [&>div]:bg-amber-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Recommendations */}
              <div className="grid gap-3">
                <h3 className="font-semibold flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Daily Recommendations</h3>
                <div className="grid gap-2">
                  {recommendations.map((rec, i) => (
                    <div key={i} className="flex gap-3 items-start bg-muted p-3 rounded-lg text-sm">
                      <div className="mt-0.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      <p>{rec}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                {/* Irrigation Advisor */}
                {irrigation && (
                  <div className="space-y-3">
                    <h3 className="font-semibold flex items-center gap-2"><Droplets className="h-4 w-4 text-blue-500" /> Irrigation Advisor</h3>
                    <div className="bg-muted p-3 rounded-lg text-sm space-y-2">
                      <div><span className="text-muted-foreground">Water Requirement:</span> <span className="font-medium">{irrigation.water_requirement}</span></div>
                      <div><span className="text-muted-foreground">Schedule:</span> <span className="font-medium">{irrigation.irrigation_schedule}</span></div>
                    </div>
                  </div>
                )}

                {/* Pest Risk */}
                {pestRisk && (
                  <div className="space-y-3">
                    <h3 className="font-semibold flex items-center gap-2"><Bug className="h-4 w-4 text-emerald-500" /> Pest Risk Prediction</h3>
                    <div className="bg-muted p-3 rounded-lg text-sm space-y-2">
                      <div>
                        <span className="text-muted-foreground">Risk Level:</span>{" "}
                        <span className={`font-medium px-2 py-0.5 rounded-full text-xs ${
                          pestRisk.pest_risk === 'High' ? 'bg-destructive/20 text-destructive' : 
                          pestRisk.pest_risk === 'Medium' ? 'bg-amber-500/20 text-amber-500' : 
                          'bg-emerald-500/20 text-emerald-500'
                        }`}>{pestRisk.pest_risk}</span>
                      </div>
                      <div className="text-muted-foreground text-xs">{pestRisk.details}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-start border-t pt-4 mt-2">
                <Button variant="outline" onClick={() => setStep("input")}>Update Farm Data</Button>
              </div>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}