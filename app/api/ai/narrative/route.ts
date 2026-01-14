import { NextRequest, NextResponse } from 'next/server';
import { aiService } from '@/lib/ai-service';
import { buildRiskNarrativePrompt, SYSTEM_PROMPTS } from '@/lib/prompts';
import { County, RiskScore } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { county, riskScore, closeDate } = body;

    if (!county || !riskScore || !closeDate) {
      return NextResponse.json(
        { error: 'County, riskScore, and closeDate are required' },
        { status: 400 }
      );
    }

    // Build the prompt
    const prompt = buildRiskNarrativePrompt(
      county as County,
      riskScore as RiskScore,
      closeDate
    );

    // Generate narrative using AI
    const aiResponse = await aiService.call(
      prompt,
      SYSTEM_PROMPTS.riskNarrative,
      {
        temperature: 0.7,
        maxTokens: 1500
      }
    );

    // Parse the JSON response
    let parsedNarrative;
    try {
      // Try to parse as JSON
      parsedNarrative = JSON.parse(aiResponse);
      
      // Validate required fields
      if (!parsedNarrative.riskLevel || !parsedNarrative.riskScore) {
        throw new Error('Missing required fields in AI response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      
      // Fallback: return a structured response with the raw text
      parsedNarrative = {
        riskLevel: riskScore.level.toUpperCase(),
        riskScore: riskScore.overall,
        summary: 'AI response could not be parsed',
        keyFactors: riskScore.factors.slice(0, 5).map((f: any) => ({
          factor: f.name,
          impact: f.impact > 15 ? 'high' : f.impact > 8 ? 'medium' : 'low',
          description: f.description,
          icon: 'alert'
        })),
        timeline: [
          { stage: 'Submission', status: 'pending', estimatedDays: 1, notes: 'Submit documents' },
          { stage: 'Processing', status: 'pending', estimatedDays: county.recordingDelay.averageDays, notes: 'Recorder processing' },
          { stage: 'Recording', status: 'pending', estimatedDays: 1, notes: 'Final recording' },
          { stage: 'Completion', status: 'pending', estimatedDays: 1, notes: 'Documents returned' }
        ],
        recommendations: [
          { action: 'Contact recorder office to confirm current processing times', timing: '3-5 days before close', rationale: 'Verify no unexpected delays' },
          { action: 'Prepare all documents in advance', timing: '2 days before close', rationale: 'Avoid last-minute issues' },
          { action: 'Schedule bringdown search', timing: '24 hours before close', rationale: 'Minimize gap exposure' }
        ],
        rawText: aiResponse
      };
    }

    return NextResponse.json({
      narrative: parsedNarrative,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Narrative generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate risk narrative' },
      { status: 500 }
    );
  }
}

