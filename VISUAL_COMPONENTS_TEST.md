# Visual Components Test Guide

## Overview
This document provides testing instructions for the new visual timeline UI components.

## Components Created

### 1. RiskBadge (`app/components/RiskBadge.tsx`)
- **Purpose**: Color-coded risk level indicator with score
- **Props**: `level` (HIGH/MEDIUM/LOW), `score` (number), `size` (sm/md/lg)
- **Colors**:
  - HIGH: Red background (#FEE2E2), Red text (#DC2626)
  - MEDIUM: Yellow background (#FEF3C7), Yellow text (#D97706)
  - LOW: Green background (#D1FAE5), Green text (#059669)

### 2. TimelineProgress (`app/components/TimelineProgress.tsx`)
- **Purpose**: Horizontal/vertical timeline showing recording process stages
- **Props**: `stages` (array of stage objects with status, estimatedDays, notes)
- **Responsive**: Horizontal on desktop, vertical on mobile
- **Status Icons**: ✓ (completed), ⚠ (at-risk), ○ (pending)

### 3. FactorCard (`app/components/FactorCard.tsx`)
- **Purpose**: Icon-based risk factor cards with impact levels
- **Props**: `factor`, `impact` (high/medium/low), `description`, `icon`
- **Icons**: 📅 calendar, 👥 users, ⏰ clock, ⚠️ alert, 📊 volume

### 4. ActionChecklistItem (`app/components/ActionChecklistItem.tsx`)
- **Purpose**: Interactive checklist with priority badges and expandable details
- **Props**: `action`, `priority` (critical/important/optional), `timing`, `duration`, `rationale`, `category`
- **Features**: 
  - Checkbox to mark complete
  - Expandable "Why?" section
  - Priority color coding
  - Category icons

## Updated Components

### AIRiskNarrative (`app/components/AIRiskNarrative.tsx`)
**Before**: Long paragraph text
**After**: Visual timeline with:
- Risk score badge at top
- Executive summary box
- Timeline progress bar
- Key risk factors as cards (2-column grid)
- Recommended actions list

### EnhancedPlaybook (`app/components/EnhancedPlaybook.tsx`)
**Before**: Paragraph recommendations
**After**: Action plan checklist with:
- Transaction details summary
- Actions grouped by timing (DO NOW, BEFORE CLOSE, DAY OF, AFTER)
- Interactive checkboxes
- Priority badges
- Transaction-specific risks section
- Escalation triggers section

## Testing Instructions

### 1. Test the Application
```bash
cd /home/nrathnakara/recording-gap-radar
npm run dev
```

### 2. Navigate to the App
Open http://localhost:3000

### 3. Test Flow
1. Enter a California address (e.g., "1 Market Street, San Francisco, CA 94105")
2. Select a close date (30 days from now)
3. Fill in Advanced Options:
   - Transaction Type: "sale"
   - Property Type: "residential"
   - Loan Amount: "500000"
   - Special Concerns: "existing lien"
4. Click "Analyze Risk"

### 4. Verify Visual Components

#### On Results Page:

**AI Risk Analysis Section** should show:
- ✅ Risk badge with color-coded level (HIGH/MEDIUM/LOW)
- ✅ Executive summary in a box
- ✅ Horizontal timeline with 4 stages (desktop) or vertical (mobile)
- ✅ Risk factor cards in 2-column grid
- ✅ Recommended actions with timing

**AI-Customized Action Plan** should show:
- ✅ Transaction details badges
- ✅ Actions grouped by timing with colored headers
- ✅ Interactive checkboxes for each action
- ✅ Priority badges (🔴 critical, 🟡 important, 🟢 optional)
- ✅ Expandable "Why?" sections
- ✅ Transaction-specific risks section
- ✅ Escalation triggers section

### 5. Test Interactions
- [ ] Click checkboxes to mark actions complete
- [ ] Click "Why?" to expand rationale
- [ ] Verify responsive layout on mobile (resize browser)
- [ ] Check dark mode compatibility (if enabled)

### 6. Test Edge Cases
- [ ] Test with no transaction context (Enhanced Playbook should not render)
- [ ] Test with AI service unavailable (should show fallback)
- [ ] Test with very long text in descriptions

## API Changes

### `/api/ai/narrative` Response Format
```json
{
  "narrative": {
    "riskLevel": "HIGH",
    "riskScore": 85,
    "summary": "Executive summary text",
    "keyFactors": [
      {
        "factor": "Holiday season",
        "impact": "high",
        "description": "Explanation",
        "icon": "calendar"
      }
    ],
    "timeline": [
      {
        "stage": "Submission",
        "status": "pending",
        "estimatedDays": 1,
        "notes": "Submit documents"
      }
    ],
    "recommendations": [
      {
        "action": "Contact recorder",
        "timing": "3 days before close",
        "rationale": "Why this matters"
      }
    ]
  }
}
```

### `/api/ai/enhance-playbook` Response Format
```json
{
  "enhancements": {
    "actionPlan": [
      {
        "action": "Task description",
        "priority": "critical",
        "timing": "now",
        "timingLabel": "As soon as possible",
        "duration": "15 min",
        "rationale": "Why important",
        "category": "documentation"
      }
    ],
    "transactionSpecificRisks": [
      {
        "risk": "Risk description",
        "mitigation": "How to address"
      }
    ],
    "escalationTriggers": [
      "Condition to escalate"
    ]
  }
}
```

## Known Issues & Limitations
- AI responses may occasionally fail to parse as JSON (fallback logic in place)
- Timeline component has fixed 4 stages (Submission, Processing, Recording, Completion)
- Checkbox state is not persisted (resets on page refresh)

## Success Criteria
✅ All components render without errors
✅ Visual hierarchy is clear and scannable
✅ Color coding is consistent and accessible
✅ Interactive elements (checkboxes, expand/collapse) work
✅ Responsive design works on mobile and desktop
✅ Information is easier to scan than previous paragraph format

## Next Steps
- Consider persisting checkbox state to localStorage
- Add print-friendly styles
- Consider adding progress percentage to action plan
- Add keyboard navigation for accessibility

