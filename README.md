# 📍 Risk Radar

**AI-Powered Property Risk Analysis Platform for US Real Estate Transactions**

A comprehensive property risk intelligence platform that provides automated risk assessments, deed history tracking, recording gap detection, and AI-generated actionable playbooks for title insurance and real estate transactions across the United States.

## 🎯 Overview

Risk Radar is an advanced property risk intelligence platform designed to streamline real estate due diligence and underwriting processes. The platform combines AI-powered analysis, comprehensive deed history tracking, and automated risk assessment to provide actionable insights for title insurance professionals, underwriters, and real estate stakeholders.

### Key Capabilities

- **AI Risk Analysis**: GPT-4-powered comprehensive property risk assessment with natural language narratives
- **Deed History Tracking**: Complete property transaction timeline with visual representation
- **Recording Gap Detection**: County-specific risk scoring and playbook generation
- **Interactive Chat Assistant**: AI-powered Q&A for property-specific inquiries
- **Automated Playbooks**: Customized action plans with timing, priorities, and escalation triggers
- **Multi-Source Intelligence**: Integration with county recorders, public records, and infrastructure data

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

## 📋 Core Features

### 1. **Smart Property Search**
- Address-based search with automatic geocoding
- County and state selection for direct access
- APN (Assessor's Parcel Number) lookup
- Expected close date for time-sensitive risk assessment
- Transaction context capture (type, property details, loan amount, special concerns)

### 2. **AI-Powered Visual Analysis** 🤖✨

#### AI Risk Analysis (GPT-4.1 Powered)
- **Risk Score Badge**: Color-coded visual indicator (High/Medium/Low)
- **Executive Summary**: One-sentence risk overview
- **Recording Timeline**: Visual progress bar showing Submission → Processing → Recording → Completion
- **Key Risk Factors**: Icon-based cards with impact levels (high/medium/low)
- **Recommended Actions**: Specific, timed recommendations with rationale

#### AI-Customized Action Plan
- **Transaction-Specific Playbook**: Tailored to your deal type, property, and concerns
- **Interactive Checklist**: Mark tasks complete as you go
- **Priority-Based Grouping**: Critical (🔴), Important (🟡), Optional (🟢)
- **Timing Sections**: DO NOW, BEFORE CLOSE, DAY OF RECORDING, AFTER RECORDING
- **Expandable Details**: Click "Why?" to see rationale for each action
- **Risk Mitigation**: Transaction-specific risks with mitigation strategies
- **Escalation Triggers**: Clear conditions for senior underwriter involvement

### 3. **Comprehensive Risk Analysis Dashboard**

#### Panel 1: Recorder Intelligence
- County recorder office details (contact, hours, location)
- Operational constraints and recording windows
- eRecording availability with vendor information
- Online document access portals with live links
- Data freshness indicators and source citations

#### Panel 2: Risk Score & Metrics
- Visual risk gauge (0-100 scale)
- Color-coded risk levels (Low/Medium/High)
- Detailed factor breakdown:
  - Recording delay estimates
  - eRecording impact analysis
  - Data freshness scoring
  - Office constraint assessment
  - Online accessibility metrics

#### Panel 3: AI-Generated Playbook
- **Bringdown Cadence**: Time-sensitive recommendations
- **Checkdown Timeline**: Step-by-step verification schedule
- **Prioritized Actions**: Critical, Important, and Optional tasks
- **Escalation Triggers**: Clear criteria for senior review
- **Risk Mitigation Strategies**: Transaction-specific guidance
- **Documentation Templates**: 
  - Gap Indemnity Agreements
  - Non-Encumbrance Affidavits
  - Title Insurance Gap Coverage Requests

### 4. **Deed History & Timeline**
- Complete property transaction history from county records
- Visual timeline with transaction dates and parties
- Document type identification and classification
- Recording information and document numbers
- Interactive timeline navigation

### 5. **AI Chat Assistant** 🤖
- Interactive property-specific Q&A
- Context-aware responses based on analysis results
- Transaction guidance and risk clarification
- Best practices and recommendations
- Streaming responses for real-time interaction

### 6. **Export & Reporting**
- Professional PDF generation
- Microsoft Word document export
- Complete playbooks with all recommendations
- Ready for underwriting file inclusion
- Timestamped reports with source attribution

### 7. **Admin Panel** (`/admin`)
- Secure password-protected access
- County data management (CRUD operations)
- Recording delay and constraint updates
- eRecording vendor information maintenance
- Automated web scraper triggers
- Analysis report history and monitoring
- Real-time data freshness tracking

### 8. **County Data Scraper**
- Automated extraction from official recorder websites
- Support for major California counties (SF, LA, San Diego)
- Office hours, phone numbers, and operational details extraction
- Timestamp tracking for data freshness
- On-demand and scheduled scraping capabilities

## 🗂️ Project Structure

```
risk-radar/
├── app/
│   ├── page.tsx                           # Main property search interface
│   ├── results/page.tsx                   # Comprehensive analysis dashboard
│   ├── risk-pulse/page.tsx               # Risk trends and analytics
│   ├── recording-gap/page.tsx            # Dedicated gap analysis tool
│   ├── admin/page.tsx                     # Admin control panel
│   ├── components/
│   │   ├── AIRiskNarrative.tsx           # AI-generated risk summaries
│   │   ├── ChatAssistant.tsx             # Interactive AI chat
│   │   ├── DeedTimeline.tsx              # Property history visualization
│   │   ├── EnhancedPlaybook.tsx          # AI-customized playbooks
│   │   ├── RiskMeter.tsx                 # Risk gauge component
│   │   ├── RecorderInfo.tsx              # County recorder details
│   │   ├── Playbook.tsx                  # Playbook display
│   │   ├── ExportButton.tsx              # PDF/Word export
│   │   ├── TimelineProgress.tsx          # Recording timeline
│   │   ├── ActionChecklistItem.tsx       # Interactive checklists
│   │   └── [30+ other components]
│   └── api/
│       ├── analyze/route.ts              # Risk analysis endpoint
│       ├── geocode/route.ts              # Address geocoding
│       ├── deed/route.ts                 # Deed history retrieval
│       ├── export/route.ts               # Document generation
│       ├── ai/
│       │   ├── narrative/route.ts        # AI risk narratives
│       │   ├── chat/route.ts             # Chat assistant
│       │   ├── predict-delay/route.ts    # Delay prediction
│       │   ├── enhance-playbook/route.ts # Playbook enhancement
│       │   └── risk-analysis/route.ts    # Comprehensive AI analysis
│       └── admin/
│           ├── counties/route.ts         # County data management
│           ├── reports/route.ts          # Report history
│           └── scrape/route.ts           # Web scraper control
├── lib/
│   ├── ai-service.ts                     # AI integration service
│   ├── types.ts                          # TypeScript definitions
│   ├── risk-calculator.ts                # Risk scoring algorithms
│   ├── playbook-generator.ts             # Playbook generation logic
│   ├── delay-predictor.ts                # ML-based delay prediction
│   ├── token-manager.ts                  # Azure OAuth management
│   ├── prompts.ts                        # AI prompt templates
│   ├── scraper.ts                        # County data scraper
│   ├── deed_history.js                   # Deed retrieval service
│   ├── repositories/
│   │   ├── deedRepository.js             # Deed data access
│   │   └── mapscoRepository.js           # Mapsco API integration
│   └── utils/
│       └── tokenManager.js               # Token utilities
├── data/
│   ├── counties.json                     # County metadata database
│   └── reports.json                      # Analysis history
└── public/                               # Static assets
```

## 🏛️ Supported Counties (Pilot)

Currently supporting 3 California counties with full data:

1. **San Francisco County**
   - Average recording delay: 3 days
   - eRecording: ✓ Yes (Simplifile)
   - Online access: ✓ Yes (sfrecorder.org)

2. **Los Angeles County**
   - Average recording delay: 5 days (high volume)
   - eRecording: ✓ Yes (Multiple vendors)
   - Online access: ✓ Yes (lavote.gov)

3. **San Diego County**
   - Average recording delay: 4 days
   - eRecording: ✓ Yes (Simplifile)
   - Online access: ✓ Yes (ACCLAIM system)

## 📊 Risk Scoring Algorithm

```
Base Risk = Recording Delay × 10
eRecording Available: -15 points
No Online Access: +10 points (included in base if missing)
Data Freshness:
  - 0-5 hours old: 0 points
  - 6-24 hours old: +5 points
  - 25-72 hours old: +10 points
  - 73+ hours old: +20 points
Office Constraints: +5 points each (max 15)

Final Score = Clamp(0, Base Risk + Modifiers, 100)

Risk Levels:
  - Low: 0-30
  - Medium: 31-60
  - High: 61-100
```

## 🔒 Security Notes

**Current Implementation:**
- Admin password is hardcoded for demo purposes
- Data stored in local JSON files
- Azure OAuth integration for external API access

**Recommended Enhancements:**
- Implement proper authentication system
- Migrate to production database
- Add API rate limiting
- Implement audit logging

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **AI**: OpenAI GPT-4 integration
- **PDF Export**: jsPDF
- **Word Export**: docx
- **Web Scraping**: Cheerio
- **Geocoding**: OpenStreetMap Nominatim API
- **Authentication**: Azure OAuth
- **Data Storage**: JSON files

## 📚 Data Sources

All data is sourced from publicly available information:

- **Official County Websites**: Recorder office pages, hours, contact info
- **eRecording Vendors**: Simplifile, Direct Legal coverage directories
- **Public Records**: Online document access portals

## 🔄 Workflow

1. **Property Search**: Enter address or select county + close date
2. **Geocoding**: Address automatically mapped to county
3. **Data Retrieval**: Fetch county recorder info and deed history
4. **AI Analysis**: GPT-4 generates risk assessment and narrative
5. **Risk Scoring**: Calculate comprehensive risk score (0-100)
6. **Playbook Generation**: AI creates customized action plan
7. **Interactive Dashboard**: View analysis, timeline, and chat with AI
8. **Export**: Generate PDF/Word reports

## 🚧 Future Enhancements

- [ ] Expand to all 58 California counties
- [ ] Multi-state support beyond California
- [ ] Real-time recorder office status monitoring
- [ ] Historical trend analytics and predictions
- [ ] Mobile-responsive design improvements
- [ ] Enhanced AI context and reasoning
- [ ] Infrastructure risk overlay mapping
- [ ] Automated report scheduling

## 📄 License

MIT License - Open source personal project

## 🤝 Contributing

Contributions welcome! Feel free to:

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

