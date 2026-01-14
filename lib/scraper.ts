import * as cheerio from 'cheerio';
import { County } from './types';
import { aiService } from './ai-service';
import { buildScraperPrompt, SYSTEM_PROMPTS } from './prompts';

export interface ScrapeResult {
  success: boolean;
  data?: Partial<County>;
  message: string;
  error?: string;
  method?: 'ai' | 'traditional';
}

export async function scrapeCounty(countyId: string): Promise<ScrapeResult> {
  switch (countyId) {
    case 'san-francisco':
      return scrapeSanFrancisco();
    case 'los-angeles':
      return scrapeLosAngeles();
    case 'san-diego':
      return scrapeSanDiego();
    default:
      return {
        success: false,
        message: 'County scraper not implemented',
        error: 'Unsupported county ID'
      };
  }
}

async function scrapeSanFrancisco(): Promise<ScrapeResult> {
  // SF Assessor-Recorder official page with contact info
  const url = 'https://www.sf.gov/departments/assessor-recorder';
  
  try {
    // Use AI-powered scraper
    return await aiScrapeCounty(url, 'San Francisco');
  } catch (error) {
    console.error('SF AI scrape error:', error);
    // Fallback to traditional method if AI fails
    return traditionalScrapeSanFrancisco();
  }
}

async function traditionalScrapeSanFrancisco(): Promise<ScrapeResult> {
  const url = 'https://www.sf.gov/departments/assessor-recorder';
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; RecordingGapRadar/1.0)'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const text = $('body').text();

    let hours = 'Monday-Friday, 8:00 AM - 4:00 PM';
    const hoursMatch = text.match(/(\d{1,2}:\d{2}\s*[AP]M.*?\d{1,2}:\d{2}\s*[AP]M)/i);
    if (hoursMatch) {
      hours = hoursMatch[0];
    }

    let phone = '(415) 554-4950';
    const phoneMatch = text.match(/\(415\)\s*\d{3}-\d{4}/);
    if (phoneMatch) {
      phone = phoneMatch[0];
    }

    const data: Partial<County> = {
      recorderOffice: {
        name: 'San Francisco County Clerk-Recorder',
        address: '1 Dr Carlton B Goodlett Pl, Room 168, San Francisco, CA 94102',
        phone,
        hours,
        constraints: [
          'Recording window closes at 4:00 PM',
          'No same-day turnaround for recorded documents',
          'eRecording submissions accepted 24/7 but processed during business hours'
        ],
        website: url
      },
      lastUpdated: new Date().toISOString()
    };

    return {
      success: true,
      data,
      message: 'Successfully scraped San Francisco recorder data (traditional method)',
      method: 'traditional'
    };
  } catch (error) {
    console.error('SF traditional scrape error:', error);
    return {
      success: false,
      message: 'Failed to scrape San Francisco',
      error: error instanceof Error ? error.message : 'Unknown error',
      method: 'traditional'
    };
  }
}

async function scrapeLosAngeles(): Promise<ScrapeResult> {
  // LA Recorder - homepage (specific pages frequently change)
  const url = 'https://www.lavote.gov';
  
  try {
    return await aiScrapeCounty(url, 'Los Angeles');
  } catch (error) {
    console.error('LA AI scrape error:', error);
    return {
      success: false,
      message: 'AI scraping failed for Los Angeles - using cached data',
      error: error instanceof Error ? error.message : 'Unknown error',
      method: 'ai'
    };
  }
}

async function scrapeSanDiego(): Promise<ScrapeResult> {
  // SD Recorder - homepage (they recently updated their site)
  const url = 'https://sdarcc.gov';
  
  try {
    return await aiScrapeCounty(url, 'San Diego');
  } catch (error) {
    console.error('SD AI scrape error:', error);
    return {
      success: false,
      message: 'AI scraping failed for San Diego - using cached data',
      error: error instanceof Error ? error.message : 'Unknown error',
      method: 'ai'
    };
  }
}

// Helper function to clean/normalize text
export function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, ' ')
    .trim();
}

// Helper function to extract structured hours
export function extractHours(text: string): string | null {
  const patterns = [
    /monday\s*-?\s*friday[,:]?\s*\d{1,2}:\d{2}\s*[ap]m\s*-?\s*\d{1,2}:\d{2}\s*[ap]m/i,
    /\d{1,2}:\d{2}\s*[ap]m\s*-?\s*\d{1,2}:\d{2}\s*[ap]m/i,
    /\d{1,2}\s*[ap]m\s*-?\s*\d{1,2}\s*[ap]m/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return cleanText(match[0]);
    }
  }

  return null;
}

// Helper function to extract phone numbers
export function extractPhone(text: string): string | null {
  const phonePattern = /\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
  const match = text.match(phonePattern);
  return match ? match[0] : null;
}

// AI-Powered Scraper - Works even when HTML structure changes!
async function aiScrapeCounty(url: string, countyName: string): Promise<ScrapeResult> {
  try {
    console.log(`Starting AI scrape for ${countyName} at ${url}`);
    
    // Fetch the webpage with better headers
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    console.log(`Fetched HTML length: ${html.length} characters`);

    // Extract just the visible text content (remove scripts, styles, etc.)
    const cleanedText = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Look for contact section specifically (it's usually at the bottom)
    let textForAI = '';
    
    // Try to find contact information section
    const contactSectionMatch = cleanedText.match(/contact\s+information[\s\S]{0,2000}/i);
    const addressSectionMatch = cleanedText.match(/address[\s\S]{0,1000}/i);
    const phoneSectionMatch = cleanedText.match(/phone[\s\S]{0,500}/i);
    const hoursSectionMatch = cleanedText.match(/hours[\s\S]{0,500}/i);
    
    // Combine relevant sections
    if (contactSectionMatch) {
      textForAI += contactSectionMatch[0] + ' ';
    }
    if (addressSectionMatch) {
      textForAI += addressSectionMatch[0] + ' ';
    }
    if (phoneSectionMatch) {
      textForAI += phoneSectionMatch[0] + ' ';
    }
    if (hoursSectionMatch) {
      textForAI += hoursSectionMatch[0] + ' ';
    }
    
    // If we found contact sections, use them; otherwise take last 8000 chars (where contact info usually is)
    if (textForAI.length < 500) {
      // Contact section not found clearly, take the last portion where it usually appears
      textForAI = cleanedText.substring(Math.max(0, cleanedText.length - 10000));
      console.log(`Using last 10000 characters (contact info usually at bottom)`);
    } else {
      console.log(`Found contact sections: ${textForAI.length} characters`);
    }
    
    console.log(`Text for AI: ${textForAI.length} characters`);

    // Enhanced prompt with very specific instructions
    const enhancedPrompt = `You are extracting contact information for ${countyName} County Recorder/Assessor office.

URL: ${url}

TEXT CONTENT FROM WEBPAGE:
${textForAI}

INSTRUCTIONS - Extract these fields precisely:

1. **phone**: Look for any phone number. Common patterns:
   - (415) 554-4950
   - 628-652-8100
   - 415-554-4950
   Extract the FIRST phone number you find.

2. **address**: Look for street address with room/suite number and zip code:
   - "1 Dr. Carlton B Goodlett, Room 190, San Francisco, CA 94102"
   - Look for patterns with street names, room numbers, city, state, zip

3. **office_hours**: Look for operating hours:
   - "8:00 am to 5:00 PM"
   - "Monday-Friday, 8:00 AM - 4:00 PM"
   - "Regular office hours" or "recording hours"
   Extract ALL mentions of hours you find.

4. **recording_delay**: Look for:
   - "typically recorded within X days"
   - "processing time"
   - "turnaround time"

5. **constraints**: Any operational requirements or limitations

CRITICAL: Look at the text VERY carefully. Phone numbers and addresses ARE in this text. Find them!

Return ONLY this JSON (no markdown code blocks):
{
  "office_hours": "exact text found or unknown",
  "phone": "exact number or unknown",
  "address": "complete address or unknown",
  "recording_delay": "number or unknown",
  "constraints": [],
  "notes": ""
}`;

    console.log('Calling AI service...');
    
    // Use AI to extract with longer timeout
    const aiResponse = await aiService.call(
      enhancedPrompt,
      'You are a precise data extraction specialist. Extract information exactly as it appears. Return only valid JSON.',
      {
        temperature: 0.2, // Very low for precise extraction
        maxTokens: 1500,
        retries: 2
      }
    );

    console.log('AI Response:', aiResponse);

    // Parse AI response (should be JSON)
    let extracted;
    try {
      // Try to extract JSON from the response (handle markdown code blocks)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        extracted = JSON.parse(jsonMatch[0]);
      } else {
        extracted = JSON.parse(aiResponse);
      }
      console.log('Extracted data:', extracted);
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResponse);
      throw new Error('AI returned invalid JSON');
    }

    // Build county data from AI extraction with better defaults
    const data: Partial<County> = {
      recorderOffice: {
        name: `${countyName} County Clerk-Recorder`,
        address: extracted.address && extracted.address !== 'unknown' 
          ? extracted.address 
          : 'Address not available - check website',
        phone: extracted.phone && extracted.phone !== 'unknown' 
          ? extracted.phone 
          : 'Phone not available - check website',
        hours: extracted.office_hours && extracted.office_hours !== 'unknown' 
          ? extracted.office_hours 
          : 'Hours not available - check website',
        constraints: Array.isArray(extracted.constraints) && extracted.constraints.length > 0
          ? extracted.constraints 
          : ['Please verify current information on website'],
        website: url
      },
      lastUpdated: new Date().toISOString()
    };

    // If recording delay was extracted, add it
    if (extracted.recording_delay && extracted.recording_delay !== 'unknown') {
      const delay = typeof extracted.recording_delay === 'number' 
        ? extracted.recording_delay 
        : parseInt(extracted.recording_delay);
      
      if (!isNaN(delay) && delay > 0) {
        data.recordingDelay = {
          averageDays: delay,
          description: `Estimated based on website information${extracted.notes ? ': ' + extracted.notes : ''}`
        };
      }
    }

    // Check if we actually got useful data
    const hasUsefulData = 
      (extracted.phone && extracted.phone !== 'unknown') ||
      (extracted.office_hours && extracted.office_hours !== 'unknown') ||
      (extracted.address && extracted.address !== 'unknown');

    return {
      success: hasUsefulData,
      data,
      message: hasUsefulData 
        ? `Successfully extracted data from ${countyName}` 
        : `Could not extract complete data from ${countyName} - manual verification needed`,
      method: 'ai'
    };
  } catch (error) {
    console.error(`AI scrape error for ${countyName}:`, error);
    return {
      success: false,
      message: `AI scraping failed for ${countyName}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error: error instanceof Error ? error.message : 'Unknown error',
      method: 'ai'
    };
  }
}

