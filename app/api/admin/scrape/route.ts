import { NextRequest, NextResponse } from 'next/server';
import { scrapeCounty } from '@/lib/scraper';
import { County } from '@/lib/types';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { countyId } = body;

    if (!countyId) {
      return NextResponse.json(
        { error: 'County ID is required' },
        { status: 400 }
      );
    }

    // Run the scraper
    const scrapeResult = await scrapeCounty(countyId);

    if (!scrapeResult.success) {
      return NextResponse.json(
        { error: scrapeResult.error || 'Scrape failed', message: scrapeResult.message },
        { status: 500 }
      );
    }

    // Load current counties data
    const countiesPath = path.join(process.cwd(), 'data', 'counties.json');
    const countiesData: County[] = JSON.parse(fs.readFileSync(countiesPath, 'utf-8'));

    // Find the county to update
    const countyIndex = countiesData.findIndex(c => c.id === countyId);

    if (countyIndex === -1) {
      return NextResponse.json(
        { error: 'County not found in database' },
        { status: 404 }
      );
    }

    // Merge scraped data with existing county data (only if we got good data)
    const existingCounty = countiesData[countyIndex];
    const scrapedOffice = scrapeResult.data?.recorderOffice;
    
    // Only update fields that were successfully extracted (not "not available" or "unknown")
    const updatedCounty: County = {
      ...existingCounty,
      recorderOffice: {
        ...existingCounty.recorderOffice,
        // Only update if we got real data (not placeholder text)
        ...(scrapedOffice?.phone && !scrapedOffice.phone.includes('not available') && { phone: scrapedOffice.phone }),
        ...(scrapedOffice?.hours && !scrapedOffice.hours.includes('not available') && { hours: scrapedOffice.hours }),
        ...(scrapedOffice?.address && !scrapedOffice.address.includes('not available') && { address: scrapedOffice.address }),
        ...(scrapedOffice?.constraints && scrapedOffice.constraints.length > 0 && 
            !scrapedOffice.constraints[0]?.includes('verify') && { constraints: scrapedOffice.constraints }),
        website: scrapedOffice?.website || existingCounty.recorderOffice.website
      },
      // Update recording delay if found
      ...(scrapeResult.data?.recordingDelay && { recordingDelay: scrapeResult.data.recordingDelay }),
      lastUpdated: new Date().toISOString()
    };

    // Update the county in the array
    countiesData[countyIndex] = updatedCounty;

    // Write back to file
    fs.writeFileSync(countiesPath, JSON.stringify(countiesData, null, 2));

    return NextResponse.json({
      success: true,
      message: scrapeResult.message,
      county: updatedCounty
    });
  } catch (error) {
    console.error('Scrape API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

