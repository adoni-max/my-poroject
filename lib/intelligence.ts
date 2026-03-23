import { SensorReading, WeatherForecast } from './api'

export interface HealthMetrics {
  score: number;
  status: 'healthy' | 'warning' | 'critical';
  reason: string;
}

export interface IrrigationRecommendation {
  action: 'Water Now' | 'Delay' | 'No Watering';
  reason: string;
  confidence: number;
}

export interface DiseaseResult {
  name: string;
  confidence: number;
  treatment: string;
  isDetected: boolean;
}

/**
 * Calculates a consolidated health score (0-100) based on sensor data.
 */
export function calculateHealthScore(
  moisture: number,
  temp: number,
  light: number,
  humidity: number
): HealthMetrics {
  let score = 100;
  let reason = 'Optimal environmental conditions.';

  // Moisture thresholds (Ideal: 45-75%)
  if (moisture < 40) {
    score -= (40 - moisture) * 2;
    if (moisture < 30) reason = 'Critical soil dehydration detected.';
    else reason = 'Sub-optimal soil moisture.';
  } else if (moisture > 80) {
    score -= (moisture - 80) * 1.5;
    reason = 'Slight over-saturation detected.';
  }

  // Temperature thresholds (Ideal: 18-28°C)
  if (temp > 30) {
    score -= (temp - 30) * 3;
    reason = 'Heat stress detected.';
  } else if (temp < 15) {
    score -= (15 - temp) * 2;
    reason = 'Cold stress detected.';
  }

  // Light & Humidity adjustments
  if (light < 20) score -= 10;
  if (humidity > 85) score -= 5;

  score = Math.max(0, Math.min(100, score));

  return {
    score: parseFloat(score.toFixed(1)),
    status: score > 75 ? 'healthy' : score > 45 ? 'warning' : 'critical',
    reason
  };
}

/**
 * Provides irrigation advice based on moisture levels and upcoming weather.
 */
export function getIrrigationAdvice(
  moisture: number,
  forecast: WeatherForecast | null
): IrrigationRecommendation {
  const rainProb = forecast?.daily.precipitation_sum[0] || 0; // mm of rain today
  const rainComing = rainProb > 2; // More than 2mm is significant

  if (moisture < 35) {
    if (rainComing) {
      return {
        action: 'Delay',
        reason: 'Soil is dry, but significant rainfall (${rainProb}mm) is imminent.',
        confidence: 0.85
      };
    }
    return {
      action: 'Water Now',
      reason: 'Critical moisture deficiency detected with no immediate rainfall expected.',
      confidence: 0.95
    };
  }

  if (moisture < 50) {
    return {
      action: rainComing ? 'No Watering' : 'Water Now',
      reason: rainComing ? 'Rainfall will replenish moisture levels.' : 'Routine hydration required to maintain optimal growth.',
      confidence: 0.8
    };
  }

  return {
    action: 'No Watering',
    reason: 'Soil saturation levels are within the target range.',
    confidence: 1.0
  };
}

/**
 * Simulates disease detection based on environmental stressors and "image metadata".
 */
export function detectDisease(
  temp: number,
  humidity: number,
  moisture: number
): DiseaseResult {
  // Logic based on common agricultural pathogens
  // High humidity + High temp = Fungal/Blight risk
  if (humidity > 80 && temp > 25) {
    return {
      name: 'Early Blight (Alternaria solani)',
      confidence: 0.89,
      treatment: 'Apply fungicide and improve ventilation/spacing.',
      isDetected: true
    };
  }

  if (moisture > 90 && humidity > 85) {
    return {
      name: 'Root Rot (Phytophthora)',
      confidence: 0.75,
      treatment: 'Reduce irrigation frequency and ensure proper drainage.',
      isDetected: true
    };
  }

  return {
    name: 'None Detected',
    confidence: 0.99,
    treatment: 'Continue routine monitoring.',
    isDetected: false
  };
}

/**
 * Suggests crops based on average climate and soil conditions.
 */
export function getCropRecommendations(
  avgTemp: number,
  avgMoisture: number
): Array<{ name: string; suitability: number }> {
  const crops = [
    { name: 'Maize', minTemp: 18, maxTemp: 32, idealMoisture: 60 },
    { name: 'Wheat', minTemp: 10, maxTemp: 25, idealMoisture: 45 },
    { name: 'Coffee', minTemp: 15, maxTemp: 24, idealMoisture: 70 },
    { name: 'Tomato', minTemp: 20, maxTemp: 30, idealMoisture: 65 },
    { name: 'Soybeans', minTemp: 20, maxTemp: 35, idealMoisture: 55 }
  ];

  return crops.map(crop => {
    let suitability = 100;
    if (avgTemp < crop.minTemp) suitability -= (crop.minTemp - avgTemp) * 5;
    if (avgTemp > crop.maxTemp) suitability -= (avgTemp - crop.maxTemp) * 5;
    suitability -= Math.abs(avgMoisture - crop.idealMoisture);
    
    return {
      name: crop.name,
      suitability: Math.max(0, Math.min(100, Math.round(suitability)))
    };
  }).sort((a, b) => b.suitability - a.suitability);
}
