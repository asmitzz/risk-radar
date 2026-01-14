import { 
  County, 
  RiskScore, 
  Playbook, 
  Recommendation, 
  BringdownCadence, 
  AffidavitTemplate 
} from './types';
import { getTimeUntilClose, assessUrgency } from './risk-calculator';

export function generatePlaybook(
  county: County,
  riskScore: RiskScore,
  expectedCloseDate: string
): Playbook {
  const hoursUntilClose = getTimeUntilClose(expectedCloseDate);
  const urgency = assessUrgency(riskScore, hoursUntilClose);

  return {
    county: county.name,
    riskScore,
    recommendations: generateRecommendations(county, riskScore, hoursUntilClose, urgency),
    bringdownCadence: generateBringdownCadence(riskScore, hoursUntilClose, urgency),
    escalationTriggers: generateEscalationTriggers(county, riskScore, urgency),
    affidavitTemplates: generateAffidavitTemplates(county, riskScore),
    generatedAt: new Date().toISOString()
  };
}

function generateRecommendations(
  county: County,
  riskScore: RiskScore,
  hoursUntilClose: number,
  urgency: 'immediate' | 'urgent' | 'normal'
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  // Timing recommendations based on risk level
  if (riskScore.level === 'high') {
    recommendations.push({
      priority: 'critical',
      category: 'timing',
      action: 'Conduct bringdown search within 4-6 hours of closing',
      rationale: `High gap risk (${riskScore.overall}/100) due to ${county.recordingDelay.averageDays}-day recording delay. Minimize exposure window.`
    });

    recommendations.push({
      priority: 'critical',
      category: 'escalation',
      action: 'Escalate to senior underwriter for gap indemnity evaluation',
      rationale: 'Risk score exceeds 60. Additional protections may be warranted.'
    });
  } else if (riskScore.level === 'medium') {
    recommendations.push({
      priority: 'high',
      category: 'timing',
      action: 'Conduct bringdown search within 12 hours of closing',
      rationale: `Moderate gap risk (${riskScore.overall}/100). Balance thoroughness with exposure minimization.`
    });
  } else {
    recommendations.push({
      priority: 'medium',
      category: 'timing',
      action: 'Standard bringdown search 24 hours before closing',
      rationale: `Low gap risk (${riskScore.overall}/100). Standard underwriting procedures sufficient.`
    });
  }

  // Verification recommendations
  if (!county.eRecording.supported) {
    recommendations.push({
      priority: 'high',
      category: 'verification',
      action: 'Call recorder office to confirm receipt and recording status',
      rationale: 'No eRecording available. Manual verification required to track document status.'
    });
  } else {
    recommendations.push({
      priority: 'medium',
      category: 'verification',
      action: 'Monitor eRecording portal for immediate confirmation',
      rationale: `eRecording via ${county.eRecording.vendor} provides real-time submission tracking.`
    });
  }

  // Office-specific recommendations
  if (county.recorderOffice.constraints.length > 0) {
    recommendations.push({
      priority: 'high',
      category: 'verification',
      action: `Verify recorder office availability: ${county.recorderOffice.hours}`,
      rationale: `Office has ${county.recorderOffice.constraints.length} operational constraints that may affect recording.`
    });
  }

  // Online access recommendations
  if (county.onlineAccess.available && county.onlineAccess.url) {
    recommendations.push({
      priority: 'medium',
      category: 'verification',
      action: `Use online portal to verify recorded documents: ${county.onlineAccess.url}`,
      rationale: 'Online access enables immediate post-recording verification.'
    });
  } else {
    recommendations.push({
      priority: 'high',
      category: 'verification',
      action: 'Request certified copies to confirm recording completion',
      rationale: 'No online document access. Physical verification required.'
    });
  }

  // Documentation recommendations
  if (riskScore.level === 'high' || riskScore.level === 'medium') {
    recommendations.push({
      priority: 'high',
      category: 'documentation',
      action: 'Obtain gap indemnity or affidavit from parties',
      rationale: 'Elevated risk warrants additional contractual protection during gap period.'
    });
  }

  // Urgency-based recommendations
  if (urgency === 'immediate') {
    recommendations.push({
      priority: 'critical',
      category: 'escalation',
      action: 'IMMEDIATE ACTION REQUIRED: Less than 24 hours to close with high risk',
      rationale: 'Compressed timeline with elevated risk demands immediate underwriter attention.'
    });
  }

  return recommendations.sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

function generateBringdownCadence(
  riskScore: RiskScore,
  hoursUntilClose: number,
  urgency: 'immediate' | 'urgent' | 'normal'
): BringdownCadence {
  let hoursBeforeClose: number;
  let description: string;
  const checkpoints: string[] = [];

  if (riskScore.level === 'high') {
    hoursBeforeClose = 6;
    description = 'High-risk scenario requires same-day bringdown within 4-6 hours of closing.';
    checkpoints.push('Initial title search completed');
    checkpoints.push('48 hours before close: Pre-bringdown review');
    checkpoints.push('12 hours before close: Preliminary check');
    checkpoints.push('4-6 hours before close: Final bringdown search');
    checkpoints.push('Immediately post-close: Confirm recording submission');
    checkpoints.push('Daily follow-up until recording confirmed');
  } else if (riskScore.level === 'medium') {
    hoursBeforeClose = 12;
    description = 'Moderate-risk scenario requires bringdown within 12 hours of closing.';
    checkpoints.push('Initial title search completed');
    checkpoints.push('24 hours before close: Preliminary check');
    checkpoints.push('12 hours before close: Final bringdown search');
    checkpoints.push('Post-close: Confirm recording submission');
    checkpoints.push('Follow-up in 2-3 business days');
  } else {
    hoursBeforeClose = 24;
    description = 'Low-risk scenario allows standard 24-hour bringdown timing.';
    checkpoints.push('Initial title search completed');
    checkpoints.push('24 hours before close: Final bringdown search');
    checkpoints.push('Post-close: Confirm recording submission');
    checkpoints.push('Follow-up in 5 business days');
  }

  return {
    hoursBeforeClose,
    description,
    checkpoints
  };
}

function generateEscalationTriggers(
  county: County,
  riskScore: RiskScore,
  urgency: 'immediate' | 'urgent' | 'normal'
): string[] {
  const triggers: string[] = [];

  triggers.push(`Gap risk score exceeds ${riskScore.level === 'high' ? 60 : 50}`);
  triggers.push(`Recording delay exceeds ${county.recordingDelay.averageDays + 2} business days`);
  triggers.push('Recorder office is closed or unavailable within 48 hours of close');
  triggers.push('New liens, judgments, or encumbrances discovered in bringdown');
  triggers.push('Bringdown data is stale (>72 hours old)');
  
  if (!county.eRecording.supported) {
    triggers.push('Physical recording submission encounters delays or rejection');
  }
  
  if (!county.onlineAccess.available) {
    triggers.push('Unable to verify recording status through online portal');
  }

  if (urgency === 'immediate') {
    triggers.push('AUTOMATIC ESCALATION: Less than 24 hours to close with high risk');
  }

  triggers.push('Any material change in property condition or ownership');
  triggers.push('Seller exhibits unusual behavior or becomes unresponsive');

  return triggers;
}

function generateAffidavitTemplates(
  county: County,
  riskScore: RiskScore
): AffidavitTemplate[] {
  const templates: AffidavitTemplate[] = [];

  // Gap Indemnity Agreement
  templates.push({
    name: 'Gap Indemnity Agreement',
    purpose: 'Provides contractual protection during the gap period between closing and recording',
    template: `GAP INDEMNITY AGREEMENT

This Gap Indemnity Agreement ("Agreement") is entered into as of [DATE] between [SELLER NAME] ("Indemnitor") and [BUYER NAME] ("Indemnitee").

WHEREAS, the parties are entering into a real property transaction for the property located at [PROPERTY ADDRESS], ${county.name} County, California;

WHEREAS, there will be a gap period between the closing of escrow and the recording of the deed with the ${county.recorderOffice.name};

WHEREAS, the current estimated recording delay is ${county.recordingDelay.averageDays} business days;

NOW THEREFORE, Indemnitor agrees to indemnify and hold harmless Indemnitee from any and all claims, liens, encumbrances, or defects that may arise or attach to the property during the gap period, including but not limited to:

1. Judgments against Indemnitor
2. Tax liens
3. Mechanic's liens
4. Any voluntary or involuntary transfers by Indemnitor
5. Any other encumbrances created by or against Indemnitor

This indemnity shall remain in effect until the deed is recorded with the ${county.recorderOffice.name} and confirmed through ${county.onlineAccess.available ? 'the online portal' : 'certified copy'}.

[SIGNATURE BLOCKS]`,
    requiredFields: ['DATE', 'SELLER NAME', 'BUYER NAME', 'PROPERTY ADDRESS']
  });

  // Seller's Affidavit
  templates.push({
    name: "Seller's Non-Encumbrance Affidavit",
    purpose: 'Sworn statement that seller has not encumbered the property and will not do so before recording',
    template: `SELLER'S NON-ENCUMBRANCE AFFIDAVIT

STATE OF CALIFORNIA
COUNTY OF ${county.name.toUpperCase()}

I, [SELLER NAME], being duly sworn, depose and say:

1. I am the owner of the real property located at [PROPERTY ADDRESS], ${county.name} County, California (APN: [APN]).

2. I have entered into an agreement to sell said property to [BUYER NAME].

3. Between the date of closing and the recording of the deed with the ${county.recorderOffice.name}, I will not:
   a. Create any new liens or encumbrances against the property
   b. Enter into any agreements affecting title to the property
   c. File for bankruptcy or any other insolvency proceeding
   d. Transfer or attempt to transfer any interest in the property

4. I understand that recording with ${county.recorderOffice.name} typically takes ${county.recordingDelay.averageDays} business days.

5. I will immediately notify [BUYER NAME] if any judgment, lien, or claim is filed against me during the gap period.

6. This affidavit is given to induce [BUYER NAME] to complete the transaction and close escrow.

I declare under penalty of perjury under the laws of the State of California that the foregoing is true and correct.

Executed on [DATE] at [CITY], California.

[SIGNATURE BLOCK]`,
    requiredFields: ['SELLER NAME', 'PROPERTY ADDRESS', 'APN', 'BUYER NAME', 'DATE', 'CITY']
  });

  // Only include title insurance gap coverage for higher risk
  if (riskScore.level === 'high' || riskScore.level === 'medium') {
    templates.push({
      name: 'Request for Gap Coverage Endorsement',
      purpose: 'Request additional title insurance coverage for the gap period',
      template: `REQUEST FOR GAP COVERAGE ENDORSEMENT

To: [TITLE COMPANY NAME]
Re: [PROPERTY ADDRESS], ${county.name} County, California

We hereby request that you provide gap coverage (or equivalent protection) for the above-referenced property transaction.

Transaction Details:
- Expected Close Date: [CLOSE DATE]
- Expected Recording Date: [ESTIMATED RECORDING DATE]
- Recording Office: ${county.recorderOffice.name}
- Average Recording Delay: ${county.recordingDelay.averageDays} business days
- Gap Risk Assessment: ${riskScore.level.toUpperCase()} (Score: ${riskScore.overall}/100)

Risk Factors:
${riskScore.factors.filter(f => f.impact > 0).map(f => `- ${f.description}`).join('\n')}

We request that the title policy be extended to cover matters that may arise during the gap period between closing and recording, including but not limited to judgments, liens, and encumbrances created by or against the seller.

${county.eRecording.supported ? `Note: Transaction will use eRecording via ${county.eRecording.vendor} to minimize gap period.` : 'Note: Physical recording will be used; extended gap coverage is essential.'}

Please confirm coverage terms and any additional premium required.

[SIGNATURE BLOCK]`,
      requiredFields: ['TITLE COMPANY NAME', 'PROPERTY ADDRESS', 'CLOSE DATE', 'ESTIMATED RECORDING DATE']
    });
  }

  return templates;
}

