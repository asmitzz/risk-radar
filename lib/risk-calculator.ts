import { County, RiskScore, RiskFactor, DataFreshness } from './types';

export function calculateRiskScore(
  county: County,
  expectedCloseDate: string,
  lastCheckDate?: string
): RiskScore {
  const factors: RiskFactor[] = [];
  let totalRisk = 0;

  // Factor 1: Recording Delay (0-70 points)
  const delayImpact = Math.min(county.recordingDelay.averageDays * 10, 70);
  factors.push({
    name: 'Recording Delay',
    value: county.recordingDelay.averageDays,
    impact: delayImpact,
    description: `Average ${county.recordingDelay.averageDays} business days to record. Longer delays increase gap exposure.`
  });
  totalRisk += delayImpact;

  // Factor 2: Time Pressure / Urgency (0-25 points)
  // Calculate how many days until close vs recording delay
  const daysUntilClose = Math.floor(getTimeUntilClose(expectedCloseDate) / 24);
  const recordingBuffer = daysUntilClose - county.recordingDelay.averageDays;
  
  let urgencyImpact = 0;
  let urgencyDescription = '';
  
  if (recordingBuffer < 0) {
    // Close date is BEFORE expected recording completion - CRITICAL
    urgencyImpact = 25;
    urgencyDescription = `CRITICAL: Closing in ${daysUntilClose} days but recording takes ${county.recordingDelay.averageDays} days. Negative ${Math.abs(recordingBuffer)} day buffer!`;
  } else if (recordingBuffer <= 2) {
    // Very tight timeline - HIGH RISK
    urgencyImpact = 20;
    urgencyDescription = `HIGH URGENCY: Only ${recordingBuffer} day buffer between close and expected recording completion.`;
  } else if (recordingBuffer <= 5) {
    // Tight timeline - MODERATE RISK
    urgencyImpact = 12;
    urgencyDescription = `MODERATE URGENCY: ${recordingBuffer} day buffer between close and expected recording completion.`;
  } else if (recordingBuffer <= 10) {
    // Reasonable timeline - LOW RISK
    urgencyImpact = 5;
    urgencyDescription = `Adequate ${recordingBuffer} day buffer between close and expected recording completion.`;
  } else {
    // Comfortable timeline - MINIMAL RISK
    urgencyImpact = 0;
    urgencyDescription = `Comfortable ${recordingBuffer} day buffer between close and expected recording completion.`;
  }
  
  factors.push({
    name: 'Timeline Urgency',
    value: daysUntilClose,
    impact: urgencyImpact,
    description: urgencyDescription
  });
  totalRisk += urgencyImpact;

  // Factor 3: eRecording Support (reduces risk by -15 if available)
  if (county.eRecording.supported) {
    factors.push({
      name: 'eRecording Available',
      value: 1,
      impact: -15,
      description: `eRecording via ${county.eRecording.vendor} can expedite processing and provide immediate confirmation.`
    });
    totalRisk -= 15;
  } else {
    factors.push({
      name: 'No eRecording',
      value: 0,
      impact: 10,
      description: 'Physical recording only. No electronic submission benefits.'
    });
    totalRisk += 10;
  }

  // Factor 4: Data Freshness (0-20 points)
  const dataFreshness = calculateDataFreshness(lastCheckDate || county.lastUpdated);
  const freshnessImpact = dataFreshness.hoursOld <= 5 ? 0 :
                          dataFreshness.hoursOld <= 24 ? 5 :
                          dataFreshness.hoursOld <= 72 ? 10 : 20;
  
  factors.push({
    name: 'Data Freshness',
    value: dataFreshness.hoursOld,
    impact: freshnessImpact,
    description: `Recording office data last verified ${dataFreshness.hoursOld}h ago. Stale data increases uncertainty.`
  });
  totalRisk += freshnessImpact;

  // Factor 5: Office Constraints (0-15 points)
  const constraintCount = county.recorderOffice.constraints.length;
  const constraintImpact = Math.min(constraintCount * 5, 15);
  factors.push({
    name: 'Office Constraints',
    value: constraintCount,
    impact: constraintImpact,
    description: `${constraintCount} operational constraints that may affect recording timeline.`
  });
  totalRisk += constraintImpact;

  // Factor 6: Online Access (reduces risk by -10 if available)
  if (county.onlineAccess.available) {
    factors.push({
      name: 'Online Document Access',
      value: 1,
      impact: -10,
      description: 'Online portal enables real-time verification of recorded documents.'
    });
    totalRisk -= 10;
  }

  // Clamp total risk between 0 and 100
  const overall = Math.max(0, Math.min(100, totalRisk));

  // Determine risk level
  const level = overall <= 30 ? 'low' : overall <= 60 ? 'medium' : 'high';

  return {
    overall,
    factors,
    level,
    calculatedAt: new Date().toISOString()
  };
}

export function calculateDataFreshness(lastUpdated: string): DataFreshness {
  const lastChecked = new Date(lastUpdated);
  const now = new Date();
  const hoursOld = Math.floor((now.getTime() - lastChecked.getTime()) / (1000 * 60 * 60));
  
  const status = hoursOld <= 5 ? 'fresh' : 
                 hoursOld <= 72 ? 'aging' : 
                 'stale';

  return {
    lastChecked: lastUpdated,
    hoursOld,
    status
  };
}

export function getTimeUntilClose(expectedCloseDate: string): number {
  const closeDate = new Date(expectedCloseDate);
  const now = new Date();
  const hoursUntilClose = Math.floor((closeDate.getTime() - now.getTime()) / (1000 * 60 * 60));
  return Math.max(0, hoursUntilClose);
}

export function assessUrgency(riskScore: RiskScore, hoursUntilClose: number): 'immediate' | 'urgent' | 'normal' {
  if (riskScore.level === 'high' && hoursUntilClose <= 24) {
    return 'immediate';
  }
  if (riskScore.level === 'high' || (riskScore.level === 'medium' && hoursUntilClose <= 48)) {
    return 'urgent';
  }
  return 'normal';
}

