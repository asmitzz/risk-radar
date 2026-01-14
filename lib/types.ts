// Core type definitions for Recording Gap Radar

export interface County {
  id: string;
  name: string;
  recorderOffice: RecorderOffice;
  eRecording: ERecordingInfo;
  recordingDelay: RecordingDelay;
  onlineAccess: OnlineAccess;
  lastUpdated: string; // ISO timestamp
  sources: Source[];
}

export interface RecorderOffice {
  name: string;
  address: string;
  phone: string;
  hours: string;
  constraints: string[];
  website: string;
}

export interface ERecordingInfo {
  supported: boolean;
  vendor?: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface RecordingDelay {
  averageDays: number;
  description: string;
}

export interface OnlineAccess {
  available: boolean;
  url?: string;
  description: string;
}

export interface Source {
  type: 'official' | 'vendor' | 'guidance';
  title: string;
  url: string;
}

export interface RiskScore {
  overall: number; // 0-100
  factors: RiskFactor[];
  level: 'low' | 'medium' | 'high';
  calculatedAt: string;
}

export interface RiskFactor {
  name: string;
  value: number;
  impact: number; // positive = increases risk
  description: string;
}

export interface Playbook {
  county: string;
  riskScore: RiskScore;
  recommendations: Recommendation[];
  bringdownCadence: BringdownCadence;
  escalationTriggers: string[];
  affidavitTemplates: AffidavitTemplate[];
  generatedAt: string;
}

export interface Recommendation {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'timing' | 'verification' | 'documentation' | 'escalation';
  action: string;
  rationale: string;
}

export interface BringdownCadence {
  hoursBeforeClose: number;
  description: string;
  checkpoints: string[];
}

export interface AffidavitTemplate {
  name: string;
  purpose: string;
  template: string;
  requiredFields: string[];
}

export interface AnalysisRequest {
  address?: string;
  county?: string;
  apn?: string;
  expectedCloseDate: string;
}

export interface AnalysisResult {
  county: County;
  riskScore: RiskScore;
  playbook: Playbook;
  dataFreshness: DataFreshness;
}

export interface DataFreshness {
  lastChecked: string;
  hoursOld: number;
  status: 'fresh' | 'aging' | 'stale';
}

export interface Report {
  id: string;
  county: string;
  timestamp: string;
  address?: string;
  riskScore: number;
}

