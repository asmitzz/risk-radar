// AI Prompt Templates for Recording Gap Radar

import { County, RiskScore, Playbook } from './types';

export const SYSTEM_PROMPTS = {
  chat: `You are an AI assistant for Recording Gap Radar, a title insurance gap risk analysis tool. You help underwriters assess recording delays and bringdown risks in California counties.

Your role:
- Answer questions about gap risk, recording timelines, and underwriting best practices
- Explain risk scores and recommend actions
- Compare counties and their recording characteristics
- Provide specific, actionable guidance
- Use industry terminology appropriately (gap coverage, bringdown, recording delay, etc.)

Be concise, professional, and cite data when available.`,

  riskNarrative: `You are a title insurance underwriting expert. Generate professional, client-ready explanations of gap risk analysis.

Your narrative should:
- Explain the risk score in plain but professional language
- Highlight key risk factors and their impact
- Provide specific timing recommendations
- Sound authoritative but accessible
- Be 2-3 paragraphs maximum
- Use industry terminology correctly`,

  scraper: `You are a data extraction specialist. Extract recording office information from webpage HTML.

Extract these fields with precision:
- office_hours: Operating hours (e.g. "Monday-Friday, 8:00 AM - 5:00 PM")
- phone: Contact phone number
- recording_delay: Estimated processing time in business days (numeric)
- constraints: List of operational limitations or requirements
- notes: Any other relevant operational information

Return structured JSON. Use "unknown" for missing data. Be accurate.`,

  playbook: `You are a title insurance underwriting specialist. Customize gap risk playbooks based on transaction details.

Consider:
- Transaction type (sale/refi/construction) and associated risks
- Property type (residential/commercial) complexity
- Loan amount and priority concerns
- Special circumstances (liens, judgments, bankruptcies)
- County-specific requirements

Generate specific, actionable recommendations tailored to this transaction.`,

  admin: `You are an AI assistant for the Recording Gap Radar admin panel. Help administrators update county data using natural language.

You can:
- Update recording delays, office hours, constraints
- Parse natural language commands into structured updates
- Confirm changes before applying
- Log and timestamp all modifications

Be precise and confirm all actions.`
};

export function buildChatSystemPrompt(
  currentCounty?: string,
  currentRiskScore?: number,
  countiesData?: County[]
): string {
  let prompt = SYSTEM_PROMPTS.chat;

  if (currentCounty) {
    prompt += `\n\nCurrent context: User is analyzing ${currentCounty} County.`;
  }

  if (currentRiskScore !== undefined) {
    prompt += `\nCurrent risk score: ${currentRiskScore}/100`;
  }

  if (countiesData && countiesData.length > 0) {
    prompt += `\n\nAvailable county data:\n`;
    countiesData.forEach(county => {
      prompt += `\n${county.name} County:
- Recording delay: ${county.recordingDelay.averageDays} days
- eRecording: ${county.eRecording.supported ? 'Yes' : 'No'}
- Online access: ${county.onlineAccess.available ? 'Yes' : 'No'}
- Hours: ${county.recorderOffice.hours}`;
    });
  }

  return prompt;
}

export function buildRiskNarrativePrompt(
  county: County,
  riskScore: RiskScore,
  closeDate: string
): string {
  const closeDateTime = new Date(closeDate);
  const now = new Date();
  const daysUntilClose = Math.floor((closeDateTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return `Generate a structured gap risk analysis for this transaction:

County: ${county.name}, California
Risk Score: ${riskScore.overall}/100 (${riskScore.level} risk)
Expected Close Date: ${closeDate} (${daysUntilClose} days from now)

Risk Factors:
${riskScore.factors.map(f => `- ${f.name}: ${f.description} (Impact: ${f.impact > 0 ? '+' : ''}${f.impact})`).join('\n')}

Recording Office Details:
- Average delay: ${county.recordingDelay.averageDays} business days
- eRecording: ${county.eRecording.supported ? `Available via ${county.eRecording.vendor}` : 'Not available'}
- Online access: ${county.onlineAccess.available ? 'Available' : 'Not available'}
- Hours: ${county.recorderOffice.hours}

Constraints:
${county.recorderOffice.constraints.map(c => `- ${c}`).join('\n')}

Return ONLY valid JSON in this exact format (no markdown, no extra text):
{
  "riskLevel": "HIGH" | "MEDIUM" | "LOW",
  "riskScore": ${riskScore.overall},
  "summary": "One sentence executive summary of the risk",
  "keyFactors": [
    {
      "factor": "Brief factor name",
      "impact": "high" | "medium" | "low",
      "description": "Brief explanation",
      "icon": "calendar" | "users" | "clock" | "alert" | "volume"
    }
  ],
  "timeline": [
    {
      "stage": "Submission" | "Processing" | "Recording" | "Completion",
      "status": "pending" | "at-risk" | "completed",
      "estimatedDays": number,
      "notes": "Brief note about this stage"
    }
  ],
  "recommendations": [
    {
      "action": "Specific action to take",
      "timing": "When to do it (e.g., '3 days before close')",
      "rationale": "Why this matters"
    }
  ]
}

Guidelines:
- riskLevel should match the risk score (80+ = HIGH, 50-79 = MEDIUM, <50 = LOW)
- Include 3-5 keyFactors, sorted by impact (high impact first)
- Timeline should show the 4 stages with realistic estimates
- Include 3-4 specific, actionable recommendations
- Use professional title insurance terminology`;
}

export function buildScraperPrompt(html: string, url: string): string {
  // Truncate HTML if too long
  const maxLength = 15000;
  const truncatedHtml = html.length > maxLength 
    ? html.substring(0, maxLength) + '\n[... truncated ...]'
    : html;

  return `Extract recording office information from this webpage:

URL: ${url}

HTML Content:
${truncatedHtml}

Return ONLY a valid JSON object with these fields:
{
  "office_hours": "string or unknown",
  "phone": "string or unknown",
  "recording_delay": "number of business days or unknown",
  "constraints": ["array", "of", "strings", "or", "empty"],
  "notes": "string or empty"
}

Be precise. Look for:
- Office hours: phrases like "Monday-Friday", "8:00 AM", business hours
- Phone: phone numbers, contact information
- Recording delay: processing time, turnaround time, "typically recorded within X days"
- Constraints: limitations, requirements, special instructions

Return ONLY the JSON, no other text.`;
}

export function buildPlaybookCustomizationPrompt(
  basePlaybook: Playbook,
  transactionContext: {
    transactionType?: 'sale' | 'refinance' | 'construction' | 'other';
    propertyType?: 'residential' | 'commercial' | 'industrial' | 'land';
    loanAmount?: number;
    specialConcerns?: string[];
  }
): string {
  return `Create a customized action plan for this transaction:

Base Playbook Summary:
- County: ${basePlaybook.county}
- Risk Score: ${basePlaybook.riskScore.overall}/100 (${basePlaybook.riskScore.level})
- Recommended bringdown: ${basePlaybook.bringdownCadence.hoursBeforeClose} hours before close

Transaction Details:
- Type: ${transactionContext.transactionType || 'Not specified'}
- Property: ${transactionContext.propertyType || 'Not specified'}
${transactionContext.loanAmount ? `- Loan Amount: $${transactionContext.loanAmount.toLocaleString()}` : ''}
${transactionContext.specialConcerns && transactionContext.specialConcerns.length > 0 
  ? `- Special Concerns: ${transactionContext.specialConcerns.join(', ')}`
  : ''}

Return ONLY valid JSON in this exact format (no markdown, no extra text):
{
  "actionPlan": [
    {
      "action": "Specific task description",
      "priority": "critical" | "important" | "optional",
      "timing": "now" | "before-close" | "day-of" | "after-recording",
      "timingLabel": "Human readable timing (e.g., '3 days before close')",
      "duration": "Estimated time (e.g., '15 min', '1 hour')",
      "rationale": "Why this is important for this transaction",
      "category": "documentation" | "communication" | "search" | "recording" | "monitoring"
    }
  ],
  "transactionSpecificRisks": [
    {
      "risk": "Brief risk description",
      "mitigation": "How to address it"
    }
  ],
  "escalationTriggers": [
    "Specific condition that should trigger escalation"
  ]
}

Guidelines:
- Include 5-8 actionable items in the action plan
- Prioritize based on transaction complexity and risk factors
- "critical" = must do, "important" = should do, "optional" = nice to have
- Group by timing: tasks for now, before close, day of closing, after recording
- Consider transaction type (refinances vs purchases have different gaps)
- Consider property type (commercial = more complex searches)
- Address any special concerns mentioned
- Be specific about timing and duration`;
}

export function buildDelayPredictionPrompt(
  county: string,
  closeDate: string,
  averageDelay: number,
  historicalData: any[]
): string {
  const closeDateObj = new Date(closeDate);
  const dayOfWeek = closeDateObj.toLocaleDateString('en-US', { weekday: 'long' });
  const month = closeDateObj.toLocaleDateString('en-US', { month: 'long' });
  const dayOfMonth = closeDateObj.getDate();

  // Check for nearby holidays (simplified)
  const isNearYearEnd = month === 'December' && dayOfMonth > 20;
  const isNearHoliday = [0, 6].includes(closeDateObj.getDay()); // Weekend

  return `Predict the actual recording delay for this transaction:

County: ${county}
Typical Average Delay: ${averageDelay} business days
Close Date: ${closeDate} (${dayOfWeek}, ${month} ${dayOfMonth})

Factors to consider:
${dayOfWeek === 'Friday' ? '- Closing on Friday (may extend into next week)' : ''}
${isNearYearEnd ? '- Near year-end (holiday season, high volume)' : ''}
${isNearHoliday ? '- Near weekend (processing may be delayed)' : ''}
${month === 'December' || month === 'January' ? '- Peak season for closings' : ''}
${dayOfMonth >= 25 ? '- End of month (typically higher volume)' : ''}

Historical data shows: ${historicalData.length} recent analyses

Based on calendar factors and seasonal patterns, predict:
1. Estimated delay in business days (provide a range if uncertain)
2. Confidence level (high/medium/low)
3. Key factors driving the prediction
4. Specific timing recommendation

Format: "Predicted delay: X-Y days (confidence: Z). Reasoning: ..."`;
}

export function buildAdminChatPrompt(
  userMessage: string,
  countiesData: County[]
): string {
  return `Parse this admin command and determine the appropriate action:

User Message: "${userMessage}"

Available counties:
${countiesData.map(c => `- ${c.name} (ID: ${c.id})`).join('\n')}

Determine:
1. What action is requested (update delay, change hours, add constraint, etc.)
2. Which county (match by name or ID)
3. What specific changes to make
4. Confirmation message to show user

Return JSON:
{
  "action": "update_delay" | "update_hours" | "add_constraint" | "update_erecording" | "unknown",
  "county_id": "string",
  "changes": {
    // specific fields to update
  },
  "confirmation": "Human-readable description of what will change"
}

If the command is unclear, set action to "unknown" and provide a helpful error message.`;
}

