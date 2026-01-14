import { NextRequest, NextResponse } from 'next/server';
import { County, AnalysisResult, Report } from '@/lib/types';
import { calculateRiskScore, calculateDataFreshness } from '@/lib/risk-calculator';
import { generatePlaybook } from '@/lib/playbook-generator';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { county: countyId, expectedCloseDate, address } = body;

    if (!countyId || !expectedCloseDate) {
      return NextResponse.json(
        { error: 'County and expected close date are required' },
        { status: 400 }
      );
    }

    // Load county data
    const countiesPath = path.join(process.cwd(), 'data', 'counties.json');
    const countiesData = JSON.parse(fs.readFileSync(countiesPath, 'utf-8'));
    const county: County | undefined = countiesData.find((c: County) => c.id === countyId);

    if (!county) {
      return NextResponse.json(
        { error: 'County not found' },
        { status: 404 }
      );
    }

    // Calculate risk score
    const riskScore = calculateRiskScore(county, expectedCloseDate);

    // Generate playbook
    const playbook = generatePlaybook(county, riskScore, expectedCloseDate);

    // Calculate data freshness
    const dataFreshness = calculateDataFreshness(county.lastUpdated);

    // Save report
    const report: Report = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      county: county.name,
      timestamp: new Date().toISOString(),
      address: address || undefined,
      riskScore: riskScore.overall
    };

    const reportsPath = path.join(process.cwd(), 'data', 'reports.json');
    const reportsData = JSON.parse(fs.readFileSync(reportsPath, 'utf-8'));
    reportsData.unshift(report); // Add to beginning
    // Keep only last 100 reports
    const updatedReports = reportsData.slice(0, 100);
    fs.writeFileSync(reportsPath, JSON.stringify(updatedReports, null, 2));

    const result: AnalysisResult = {
      county,
      riskScore,
      playbook,
      dataFreshness
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const countyId = searchParams.get('county');

    if (!countyId) {
      return NextResponse.json(
        { error: 'County parameter is required' },
        { status: 400 }
      );
    }

    // Load county data
    const countiesPath = path.join(process.cwd(), 'data', 'counties.json');
    const countiesData = JSON.parse(fs.readFileSync(countiesPath, 'utf-8'));
    const county: County | undefined = countiesData.find((c: County) => c.id === countyId);

    if (!county) {
      return NextResponse.json(
        { error: 'County not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(county);
  } catch (error) {
    console.error('Error fetching county:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

