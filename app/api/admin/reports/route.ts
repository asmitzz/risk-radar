import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const reportsPath = path.join(process.cwd(), 'data', 'reports.json');
    const reportsData = JSON.parse(fs.readFileSync(reportsPath, 'utf-8'));
    return NextResponse.json(reportsData);
  } catch (error) {
    console.error('Error reading reports:', error);
    return NextResponse.json(
      { error: 'Failed to load reports' },
      { status: 500 }
    );
  }
}

