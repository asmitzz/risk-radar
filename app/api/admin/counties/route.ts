import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { County } from '@/lib/types';

export async function GET() {
  try {
    const countiesPath = path.join(process.cwd(), 'data', 'counties.json');
    const countiesData = JSON.parse(fs.readFileSync(countiesPath, 'utf-8'));
    return NextResponse.json(countiesData);
  } catch (error) {
    console.error('Error reading counties:', error);
    return NextResponse.json(
      { error: 'Failed to load counties' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const updatedCounty: County = await request.json();
    
    const countiesPath = path.join(process.cwd(), 'data', 'counties.json');
    const countiesData: County[] = JSON.parse(fs.readFileSync(countiesPath, 'utf-8'));
    
    // Find and update the county
    const index = countiesData.findIndex(c => c.id === updatedCounty.id);
    
    if (index === -1) {
      return NextResponse.json(
        { error: 'County not found' },
        { status: 404 }
      );
    }
    
    // Update the county with new timestamp
    countiesData[index] = {
      ...updatedCounty,
      lastUpdated: new Date().toISOString()
    };
    
    // Write back to file
    fs.writeFileSync(countiesPath, JSON.stringify(countiesData, null, 2));
    
    return NextResponse.json({ success: true, county: countiesData[index] });
  } catch (error) {
    console.error('Error updating county:', error);
    return NextResponse.json(
      { error: 'Failed to update county' },
      { status: 500 }
    );
  }
}

