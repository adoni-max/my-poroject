// Multi-Node Agricultural Sensor Mock Data Generator
// Generates realistic sensor data for Nodes B, C, D, etc.

import { SensorReading, ExtendedSensorReading, NodeStatus, GPSCoords } from './api'

// GPS coordinates for each node (fixed positions in a farm layout)
const NODE_GPS_COORDS: Record<string, GPSCoords> = {
  'A': { lat: 9.0320, lon: 38.7450, elevation: 2350 }, // Real node - Addis Ababa area
  'B': { lat: 9.0325, lon: 38.7455, elevation: 2348 },
  'C': { lat: 9.0318, lon: 38.7460, elevation: 2352 },
  'D': { lat: 9.0315, lon: 38.7445, elevation: 2349 },
  'E': { lat: 9.0330, lon: 38.7440, elevation: 2351 },
  'F': { lat: 9.0310, lon: 38.7470, elevation: 2347 },
}

// Base environmental values per zone (different crop types have different baselines)
const ZONE_BASELINES: Record<string, Record<string, number>> = {
  'A': { temperature: 24, humidity: 60, soilMoisture: 55, nitrogen: 75, ph: 6.5, light: 450 },
  'B': { temperature: 23, humidity: 62, soilMoisture: 50, nitrogen: 80, ph: 6.8, light: 420 },
  'C': { temperature: 25, humidity: 58, soilMoisture: 60, nitrogen: 70, ph: 6.3, light: 480 },
  'D': { temperature: 24, humidity: 61, soilMoisture: 52, nitrogen: 78, ph: 6.6, light: 440 },
  'E': { temperature: 22, humidity: 65, soilMoisture: 58, nitrogen: 72, ph: 6.4, light: 400 },
  'F': { temperature: 26, humidity: 55, soilMoisture: 48, nitrogen: 82, ph: 6.9, light: 500 },
}

// Crop-specific yield baselines (tons per hectare)
const CROP_YIELD_BASELINES: Record<string, number> = {
  'Wheat': 4.5,
  'Corn': 8.2,
  'Soybeans': 3.8,
  'Rice': 6.5,
  'Tomatoes': 45.0,
  'Potatoes': 35.0,
  'Lettuce': 25.0,
}

/**
 * Generates a realistic sensor reading with natural fluctuations
 */
export function generateMockReading(
  nodeId: string,
  sensorType: string,
  offsetHours: number = 0
): ExtendedSensorReading {
  const now = Date.now() - (offsetHours * 3600000)
  const time = new Date(now)
  const hour = time.getHours() + (time.getMinutes() / 60)

  const baseline = ZONE_BASELINES[nodeId] || ZONE_BASELINES['A']
  const nodeHash = nodeId.charCodeAt(0)

  let value: number
  let unit: string

  switch (sensorType) {
    case 'temperature':
      // Diurnal cycle: cooler at night, warmer during day
      value = baseline.temperature + Math.sin((hour - 6) * Math.PI / 12) * 5
      value += (Math.random() - 0.5) * 1.5 // Small noise
      unit = '°C'
      break

    case 'humidity':
      // Inverse of temperature pattern
      value = baseline.humidity - Math.sin((hour - 6) * Math.PI / 12) * 10
      value += (Math.random() - 0.5) * 3
      unit = '%'
      break

    case 'soil_moisture':
      // Slow depletion with irrigation events
      const baseMoisture = baseline.soilMoisture
      const depletion = Math.sin(hour / 6) * 5
      const nodeVariation = (nodeHash % 10) - 5
      value = baseMoisture + depletion + nodeVariation + (Math.random() - 0.5) * 2
      unit = '%'
      break

    case 'nitrogen':
      // Relatively stable with slow drift
      value = baseline.nitrogen + Math.sin(hour / 24) * 3 + (Math.random() - 0.5) * 2
      unit = 'ppm'
      break

    case 'ph':
      // Very stable, minimal fluctuation
      value = baseline.ph + (Math.random() - 0.5) * 0.2
      unit = 'pH'
      break

    case 'light':
      // Zero at night, peak at noon
      const daylightFactor = Math.max(0, Math.sin((hour - 6) * Math.PI / 12))
      value = baseline.light * daylightFactor + Math.random() * 20
      unit = 'μmol/m²/s'
      break

    case 'pressure':
      // Atmospheric pressure with weather variation
      value = 1013 + Math.sin(hour / 12) * 5 + (Math.random() - 0.5) * 2
      unit = 'hPa'
      break

    case 'battery':
      // Slow discharge with occasional jumps (simulating charging)
      const baseBattery = 85 - (nodeHash % 20)
      value = Math.max(20, baseBattery + Math.sin(hour / 48) * 10 + (Math.random() - 0.5) * 5)
      unit = '%'
      break

    default:
      value = 0
      unit = ''
  }

  return {
    id: `mock-${nodeId}-${sensorType}-${now}-${Math.random().toString(36).substr(2, 9)}`,
    node_id: nodeId,
    sensor_type: sensorType as any,
    value: parseFloat(value.toFixed(2)),
    unit,
    device_id: `AGR-${nodeId}-${sensorType.toUpperCase().substr(0, 3)}`,
    farm_id: 'farm-001',
    zone_id: nodeId,
    created_at: time.toISOString(),
    gps_coords: NODE_GPS_COORDS[nodeId],
    battery_level: sensorType === 'battery' ? value : generateMockReading(nodeId, 'battery', 0).value,
    signal_strength: 85 + (nodeHash % 15) - Math.abs(Math.random() * 10),
    calibration_status: Math.random() > 0.1 ? 'calibrated' : 'needs_calibration',
  }
}

/**
 * Generates a complete sensor history for a node
 */
export function generateMockHistory(nodeId: string, limit: number = 50): ExtendedSensorReading[] {
  const types = ['temperature', 'humidity', 'soil_moisture', 'nitrogen', 'ph', 'light', 'pressure']
  const history: ExtendedSensorReading[] = []

  for (let i = 0; i < limit; i++) {
    const type = types[i % types.length]
    history.push(generateMockReading(nodeId, type, i * 0.25)) // Every 15 minutes
  }

  return history.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

/**
 * Generates a complete node status object
 */
export function generateNodeStatus(nodeId: string): NodeStatus {
  const baseline = ZONE_BASELINES[nodeId] || ZONE_BASELINES['A']
  const now = new Date()
  const hour = now.getHours() + (now.getMinutes() / 60)

  // Generate current readings for all sensor types
  const currentReadings: Record<string, number> = {}
  const types = ['temperature', 'humidity', 'soil_moisture', 'nitrogen', 'ph', 'light']

  types.forEach(type => {
    const reading = generateMockReading(nodeId, type, 0)
    currentReadings[type] = reading.value
  })

  // Calculate health score based on readings
  const healthFactors = [
    currentReadings.soil_moisture > 40 && currentReadings.soil_moisture < 70 ? 1 : 0.7,
    currentReadings.temperature > 18 && currentReadings.temperature < 30 ? 1 : 0.8,
    currentReadings.nitrogen > 60 && currentReadings.nitrogen < 90 ? 1 : 0.85,
    currentReadings.ph > 6.0 && currentReadings.ph < 7.5 ? 1 : 0.8,
  ]

  const healthScore = Math.round(healthFactors.reduce((a, b) => a * b, 1) * 100)

  // Determine status based on health
  let status: 'healthy' | 'warning' | 'critical'
  if (healthScore > 80) status = 'healthy'
  else if (healthScore > 60) status = 'warning'
  else status = 'critical'

  // Generate alerts
  const alerts: string[] = []
  if (currentReadings.soil_moisture < 35) alerts.push('Low soil moisture detected')
  if (currentReadings.temperature > 32) alerts.push('Heat stress warning')
  if (currentReadings.nitrogen < 50) alerts.push('Nitrogen deficiency detected')
  if (currentReadings.ph < 5.5 || currentReadings.ph > 7.5) alerts.push('pH imbalance detected')

  // Irrigation recommendation
  const needsIrrigation = currentReadings.soil_moisture < 40
  const irrigationAdvice = needsIrrigation
    ? `Initiate irrigation cycle for Node ${nodeId}. Target: 15mm water depth.`
    : currentReadings.soil_moisture > 70
    ? 'Reduce irrigation frequency. Soil saturation approaching optimal.'
    : 'Maintain current irrigation schedule.'

  return {
    nodeId,
    status,
    healthScore,
    alerts,
    gpsCoords: NODE_GPS_COORDS[nodeId],
    lastSync: now.toISOString(),
    currentReadings,
    needsIrrigation,
    irrigationAdvice,
    batteryLevel: currentReadings.battery || generateMockReading(nodeId, 'battery', 0).value,
    signalStrength: generateMockReading(nodeId, 'signal', 0).signal_strength,
  }
}

/**
 * Generates revenue projection based on crop type and health
 */
export function generateRevenueProjection(nodeId: string, cropType: string, healthScore: number): number {
  const baseYield = CROP_YIELD_BASELINES[cropType] || 5.0
  const healthFactor = healthScore / 100
  const marketPrice = 200 + (nodeId.charCodeAt(0) % 50) // Variable by node

  return Math.round(baseYield * healthFactor * marketPrice * 100)
}

/**
 * Generates a complete zone object with all sensor data
 */
export function generateCompleteZone(nodeId: string, cropType: string): {
  id: string
  name: string
  size: number
  cropType: string
  status: 'healthy' | 'warning' | 'critical'
  soilMoisture: number
  temperature: number
  lightLevel: number
  humidity: number
  pressure: number
  nitrogen: number
  ph: number
  sensorCount: number
  predictedYield: number
  targetYield: number
  revenue: number
  healthScore: number
  healthReason: string
  alerts: string[]
  sensorLog: ExtendedSensorReading[]
  lastSync: string
  lastIrrigation: string
  gpsCoords: GPSCoords
  batteryLevel: number
  signalStrength: number
} {
  const nodeStatus = generateNodeStatus(nodeId)
  const baseline = ZONE_BASELINES[nodeId] || ZONE_BASELINES['A']

  const sensorLog = generateMockHistory(nodeId, 50)
  const predictedYield = Math.round(generateRevenueProjection(nodeId, cropType, nodeStatus.healthScore) / 200)
  const revenue = generateRevenueProjection(nodeId, cropType, nodeStatus.healthScore)

  // Generate health reason
  const healthReasons: Record<string, string> = {
    healthy: 'All biometric parameters within optimal range',
    warning: nodeStatus.alerts[0] || 'Minor parameter deviation detected',
    critical: nodeStatus.alerts[0] || 'Critical threshold breach - immediate action required',
  }

  return {
    id: nodeId,
    name: `Sector ${nodeId}`,
    size: parseFloat((Math.random() * 5 + 3).toFixed(1)),
    cropType,
    status: nodeStatus.status,
    soilMoisture: nodeStatus.currentReadings.soil_moisture,
    temperature: nodeStatus.currentReadings.temperature,
    lightLevel: nodeStatus.currentReadings.light,
    humidity: nodeStatus.currentReadings.humidity,
    pressure: baseline.pressure,
    nitrogen: nodeStatus.currentReadings.nitrogen,
    ph: nodeStatus.currentReadings.ph,
    sensorCount: 6,
    predictedYield,
    targetYield: predictedYield * 1.1,
    revenue,
    healthScore: nodeStatus.healthScore,
    healthReason: healthReasons[nodeStatus.status],
    alerts: nodeStatus.alerts,
    sensorLog,
    lastSync: nodeStatus.lastSync,
    lastIrrigation: new Date(Date.now() - 86400000 * Math.floor(Math.random() * 3)).toISOString(),
    gpsCoords: nodeStatus.gpsCoords,
    batteryLevel: nodeStatus.batteryLevel,
    signalStrength: nodeStatus.signalStrength,
  }
}
