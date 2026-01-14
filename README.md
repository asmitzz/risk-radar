# 📍 Recording Gap Radar

**California Recording Risk Analysis & Automated Underwriting Playbook Generator**

A proof-of-concept application that quantifies recording/bringdown risk (the "gap") by California county and generates actionable underwriting playbooks with checkdown cadence, escalation triggers, and needed affidavits/indemnities.

## 🎯 Problem Statement

Recording delays and office-by-office variation are known risk drivers for gap exposure. Underwriters typically handle this with tribal knowledge, emails, and phone calls. Recording Gap Radar automates:

- **Risk Assessment**: Real-time gap risk scoring (0-100) based on county-specific factors
- **Recorder Intelligence**: Office hours, constraints, eRecording availability, online access
- **Playbook Generation**: Automated bringdown cadence recommendations, escalation triggers, and affidavit templates
- **Export**: Professional PDF/Word playbooks ready for underwriting files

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

## 📋 Features

### 1. **Smart Input**
- Search by address (automatic geocoding) or direct county selection
- Expected close date for time-sensitive risk assessment
- Support for APN (Assessor's Parcel Number)
- **Advanced Options**: Transaction context (type, property, loan amount, special concerns)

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

### 3. **Three-Panel Analysis Display**

#### Panel 1: Recorder Reality Check
- Office name, address, phone, hours, website
- Operational constraints and recording windows
- eRecording availability and vendor information
- Online document access status with portal links
- Data freshness indicators
- Source citations for all information

#### Panel 2: Gap Risk Meter (0-100)
- Visual gauge showing overall risk score
- Color-coded risk levels: Low (green), Medium (yellow), High (red)
- Detailed breakdown of contributing factors:
  - Recording delay estimate
  - eRecording availability impact
  - Data freshness score
  - Office constraints
  - Online access availability

#### Panel 3: Underwriting Playbook
- **Bringdown Cadence**: Recommended hours before closing
- **Checkdown Timeline**: Step-by-step verification schedule
- **Action Items**: Prioritized recommendations with rationale
- **Escalation Triggers**: Clear criteria for senior underwriter involvement
- **Documentation Templates**: 
  - Gap Indemnity Agreement
  - Seller's Non-Encumbrance Affidavit
  - Title Insurance Gap Coverage Request

### 3. **Export Functionality**
- Generate professional PDF or Word documents
- Complete playbook with all recommendations and templates
- Ready for inclusion in underwriting files

### 4. **Admin Panel** (`/admin`)
- Password-protected (POC password: `gap2024`)
- Edit county data: recording delays, hours, constraints
- Update eRecording and online access information
- Manual scraper trigger for each county
- View recent analysis reports with risk scores
- Real-time data freshness monitoring

### 5. **County Data Scraper**
- Automated extraction from official recorder websites
- San Francisco, Los Angeles, and San Diego supported
- Extracts office hours, phone numbers, and operational details
- Updates county data with timestamp tracking

## 🗂️ Project Structure

```
recording-gap-radar/
├── app/
│   ├── page.tsx                    # Home page with input form
│   ├── results/page.tsx            # Three-panel analysis display
│   ├── admin/page.tsx              # Admin panel
│   ├── components/
│   │   ├── RiskMeter.tsx          # Risk gauge visualization
│   │   ├── RecorderInfo.tsx       # Recorder details panel
│   │   ├── Playbook.tsx           # Playbook display
│   │   └── ExportButton.tsx       # Export controls
│   └── api/
│       ├── analyze/route.ts       # Risk analysis endpoint
│       ├── geocode/route.ts       # Address-to-county geocoding
│       ├── export/route.ts        # PDF/Word generation
│       └── admin/
│           ├── counties/route.ts  # County CRUD operations
│           ├── reports/route.ts   # Report history
│           └── scrape/route.ts    # Scraper trigger
├── lib/
│   ├── types.ts                   # TypeScript interfaces
│   ├── risk-calculator.ts         # Risk scoring logic
│   ├── playbook-generator.ts      # Playbook generation
│   └── scraper.ts                 # County data scraper
├── data/
│   ├── counties.json              # County metadata
│   └── reports.json               # Analysis history
└── package.json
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

**For POC/Demo Only:**
- Admin password is hardcoded (`gap2024`)
- No authentication system implemented
- Data stored in local JSON files (not production-ready)

**For Production:**
- Implement proper authentication (e.g., Auth0, Clerk)
- Use secure database (PostgreSQL, MongoDB)
- Add API rate limiting
- Implement audit logging
- Secure sensitive data with encryption

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **PDF Export**: jsPDF
- **Word Export**: docx
- **Web Scraping**: Cheerio
- **Geocoding**: OpenStreetMap Nominatim API
- **Data Storage**: JSON files (POC only)

## 📚 Data Sources & Citations

All county data is sourced from publicly available information:

- **Official County Websites**: Recorder office pages, hours, contact info
- **eRecording Vendors**: Simplifile, Direct Legal coverage directories
- **Title Industry Guidance**: BHFS, Stewart Title gap coverage guidance
- **Public Records**: Online document access portals

Every data point includes source citations visible in the app.

## 🔄 Workflow

1. **User Input**: Enter California address or select county + close date
2. **Geocoding**: Address automatically mapped to county (if provided)
3. **Risk Analysis**: Calculate gap risk score based on current county data
4. **Playbook Generation**: Create customized recommendations and templates
5. **Three-Panel Display**: Show recorder info, risk meter, and playbook
6. **Export**: Download complete playbook as PDF or Word document
7. **Admin Updates**: Periodically refresh county data via scraper or manual edits

## 🎯 Demo Flow

```
User: "123 Market St, San Francisco, CA" + Close Date: 2025-12-20
  ↓
Geocode → San Francisco County
  ↓
Load County Data → 3-day recording delay, eRecording available
  ↓
Calculate Risk → 35/100 (Medium Risk)
  ↓
Generate Playbook → "Bringdown within 12 hours. Use eRecording. Confirm availability."
  ↓
Display Results → Three panels with full analysis
  ↓
Export → gap-radar-playbook-san-francisco-1702944000.pdf
```

## 🚧 Future Enhancements

- [ ] Support all 58 California counties
- [ ] Real-time recorder office status API integration
- [ ] Historical recording delay analytics
- [ ] Email alerts for risk threshold breaches
- [ ] Integration with title production software
- [ ] Multi-state support beyond California
- [ ] Mobile app for field underwriters
- [ ] AI-powered constraint extraction from recorder websites

## 📄 License

POC/Demo project - Not licensed for production use.

## 🤝 Contributing

This is a proof-of-concept hackathon project. For questions or collaboration:

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

## ⚠️ Disclaimer

This tool provides guidance based on publicly available information. Always verify:
- Current recorder office status before closing
- Recording deadlines and constraints
- Title insurance coverage terms
- Local underwriting requirements

Not a substitute for professional underwriting judgment or legal advice.

## 📞 Support

For issues or questions:
- Check the `/admin` panel for data freshness
- Verify county data sources
- Review risk calculation methodology in `lib/risk-calculator.ts`

---

**Built with ❤️ for the title insurance underwriting community**
