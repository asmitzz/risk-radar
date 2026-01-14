import { NextRequest, NextResponse } from 'next/server';
import { aiService } from '@/lib/ai-service';
import { buildPlaybookCustomizationPrompt, SYSTEM_PROMPTS } from '@/lib/prompts';
import { Playbook } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { playbook, transactionContext } = body;

    if (!playbook) {
      return NextResponse.json(
        { error: 'Playbook is required' },
        { status: 400 }
      );
    }

    // If no transaction context, return original playbook
    if (!transactionContext || Object.keys(transactionContext).length === 0) {
      return NextResponse.json({
        enhancements: [],
        message: 'No transaction context provided'
      });
    }

    // Build customization prompt
    const prompt = buildPlaybookCustomizationPrompt(
      playbook as Playbook,
      transactionContext
    );

    // Get AI enhancements
    const aiResponse = await aiService.call(
      prompt,
      SYSTEM_PROMPTS.playbook,
      {
        temperature: 0.7,
        maxTokens: 2000
      }
    );

    // Parse the JSON response
    let parsedEnhancements;
    try {
      // Try to parse as JSON
      parsedEnhancements = JSON.parse(aiResponse);
      
      // Validate required fields
      if (!parsedEnhancements.actionPlan || !Array.isArray(parsedEnhancements.actionPlan)) {
        throw new Error('Missing or invalid actionPlan in AI response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      
      // Fallback: create a basic structured response
      parsedEnhancements = {
        actionPlan: [
          {
            action: 'Review transaction-specific requirements',
            priority: 'important',
            timing: 'now',
            timingLabel: 'As soon as possible',
            duration: '30 min',
            rationale: 'Ensure all transaction details are properly documented',
            category: 'documentation'
          },
          {
            action: 'Contact recorder office for current processing times',
            priority: 'important',
            timing: 'before-close',
            timingLabel: '3-5 days before close',
            duration: '15 min',
            rationale: 'Verify no unexpected delays or changes',
            category: 'communication'
          },
          {
            action: 'Prepare bringdown search',
            priority: 'critical',
            timing: 'before-close',
            timingLabel: '24 hours before close',
            duration: '1 hour',
            rationale: 'Minimize gap exposure and identify any new issues',
            category: 'search'
          }
        ],
        transactionSpecificRisks: [
          {
            risk: 'Standard gap risk applies',
            mitigation: 'Follow recommended bringdown cadence'
          }
        ],
        escalationTriggers: [
          'New liens or judgments discovered during bringdown',
          'Recording delay exceeds estimated timeframe',
          'Recorder office announces system outages or delays'
        ],
        rawText: aiResponse
      };
    }

    return NextResponse.json({
      enhancements: parsedEnhancements,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Playbook enhancement error:', error);
    return NextResponse.json(
      { error: 'Failed to enhance playbook' },
      { status: 500 }
    );
  }
}

