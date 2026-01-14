// Predictive Delay Estimator - Uses AI to predict actual recording delays

import { aiService } from './ai-service';
import { buildDelayPredictionPrompt, SYSTEM_PROMPTS } from './prompts';
import { Report } from './types';

export interface DelayPrediction {
  predictedDays: number;
  minDays: number;
  maxDays: number;
  confidence: 'high' | 'medium' | 'low';
  factors: string[];
  reasoning: string;
}

export async function predictRecordingDelay(
  county: string,
  closeDate: string,
  averageDelay: number,
  historicalReports: Report[]
): Promise<DelayPrediction> {
  try {
    // Build prompt with calendar analysis
    const prompt = buildDelayPredictionPrompt(
      county,
      closeDate,
      averageDelay,
      historicalReports
    );

    // Get AI prediction
    const aiResponse = await aiService.call(
      prompt,
      'You are a data analyst specializing in recording timeline predictions. Analyze calendar factors and historical data to predict actual recording delays.',
      {
        temperature: 0.5, // More deterministic
        maxTokens: 800
      }
    );

    // Parse the AI response
    const prediction = parseDelayPrediction(aiResponse, averageDelay);
    
    return prediction;
  } catch (error) {
    console.error('Delay prediction error:', error);
    
    // Fallback to simple calendar-based prediction
    return calculateFallbackPrediction(closeDate, averageDelay);
  }
}

function parseDelayPrediction(aiResponse: string, fallbackAverage: number): DelayPrediction {
  try {
    // Try to extract structured data from AI response
    const daysMatch = aiResponse.match(/(\d+)(?:-(\d+))?\s*(?:business\s*)?days?/i);
    const confidenceMatch = aiResponse.match(/confidence:\s*(high|medium|low)/i);
    
    let predictedDays = fallbackAverage;
    let minDays = fallbackAverage;
    let maxDays = fallbackAverage;
    
    if (daysMatch) {
      if (daysMatch[2]) {
        // Range format: "X-Y days"
        minDays = parseInt(daysMatch[1]);
        maxDays = parseInt(daysMatch[2]);
        predictedDays = Math.floor((minDays + maxDays) / 2);
      } else {
        // Single value: "X days"
        predictedDays = parseInt(daysMatch[1]);
        minDays = Math.max(1, predictedDays - 1);
        maxDays = predictedDays + 2;
      }
    }

    const confidence = (confidenceMatch?.[1]?.toLowerCase() as 'high' | 'medium' | 'low') || 'medium';
    
    // Extract factors
    const factors: string[] = [];
    if (aiResponse.toLowerCase().includes('friday')) factors.push('Friday closing');
    if (aiResponse.toLowerCase().includes('holiday')) factors.push('Near holiday');
    if (aiResponse.toLowerCase().includes('year-end') || aiResponse.toLowerCase().includes('december')) factors.push('Year-end rush');
    if (aiResponse.toLowerCase().includes('month-end')) factors.push('Month-end volume');
    if (aiResponse.toLowerCase().includes('weekend')) factors.push('Weekend proximity');

    return {
      predictedDays,
      minDays,
      maxDays,
      confidence,
      factors: factors.length > 0 ? factors : ['Standard processing'],
      reasoning: aiResponse
    };
  } catch (error) {
    console.error('Failed to parse prediction:', error);
    return calculateFallbackPrediction(new Date().toISOString(), fallbackAverage);
  }
}

function calculateFallbackPrediction(closeDate: string, averageDelay: number): DelayPrediction {
  const closeDateObj = new Date(closeDate);
  const dayOfWeek = closeDateObj.getDay();
  const month = closeDateObj.getMonth();
  const dayOfMonth = closeDateObj.getDate();
  
  let adjustment = 0;
  const factors: string[] = [];

  // Friday closing
  if (dayOfWeek === 5) {
    adjustment += 1;
    factors.push('Friday closing');
  }

  // Weekend proximity
  if (dayOfWeek === 6 || dayOfWeek === 0) {
    adjustment += 1;
    factors.push('Weekend proximity');
  }

  // Year-end (December 20-31)
  if (month === 11 && dayOfMonth >= 20) {
    adjustment += 2;
    factors.push('Year-end holiday season');
  }

  // Month-end (last 5 days)
  if (dayOfMonth >= 25) {
    adjustment += 1;
    factors.push('Month-end volume');
  }

  // Summer months (slightly slower)
  if (month >= 5 && month <= 7) {
    adjustment += 0.5;
    factors.push('Summer season');
  }

  const predictedDays = Math.round(averageDelay + adjustment);
  
  return {
    predictedDays,
    minDays: Math.max(1, predictedDays - 1),
    maxDays: predictedDays + 2,
    confidence: 'medium',
    factors: factors.length > 0 ? factors : ['Standard processing'],
    reasoning: `Based on calendar analysis: ${factors.join(', ')}`
  };
}

