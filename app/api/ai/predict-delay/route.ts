import { NextRequest, NextResponse } from 'next/server';
import { predictRecordingDelay } from '@/lib/delay-predictor';
import { Report } from '@/lib/types';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { county, closeDate, averageDelay } = body;

    if (!county || !closeDate || !averageDelay) {
      return NextResponse.json(
        { error: 'County, closeDate, and averageDelay are required' },
        { status: 400 }
      );
    }

    // Load historical reports
    const reportsPath = path.join(process.cwd(), 'data', 'reports.json');
    const reports: Report[] = JSON.parse(fs.readFileSync(reportsPath, 'utf-8'));
    
    // Filter reports for this county
    const countyReports = reports.filter(r => r.county === county);

    // Get prediction
    const prediction = await predictRecordingDelay(
      county,
      closeDate,
      averageDelay,
      countyReports
    );

    return NextResponse.json(prediction);
  } catch (error) {
    console.error('Delay prediction error:', error);
    return NextResponse.json(
      { error: 'Failed to predict delay' },
      { status: 500 }
    );
  }
}

