import { NextResponse } from 'next/server';
const deedRepository = require('../../../lib/repositories/deedRepository');
const axios = require('axios');
const { getAccessToken } = require('../../../lib/utils/tokenManager');

const AI_ENDPOINT = 'https://adb-4052692036604000.0.azuredatabricks.net/serving-endpoints/endpoint-bridge-unit-service-4-1/invocations';

async function extractDeedHistoryWithAI(pdfText: string) {
  try {
    const accessToken = await getAccessToken();

    const prompt = `You are a strict JSON extraction engine.
Your job:
- Read the transaction history text provided.
- Extract a clean, chronological timeline of all transactions for the property.
- Return ONLY a single valid JSON object.
- Do NOT include any explanations, comments, or extra text outside the JSON.
- Do NOT wrap the JSON in backticks or markdown.

Output JSON MUST follow this exact schema:
{
  "property_address": string | null,
  "transactions": [
    {
      "sequence": integer,
      "recording_date": string | null,
      "transaction_date": string | null,
      "type": string,
      "buyer": string | null,
      "seller": string | null,
      "amount": number | null,
      "document_number": string | null,
      "transfer_type": string | null,
      "vesting": string | null,
      "notes": string | null
    }
  ]
}

Rules:
- Sort transactions chronologically by recording_date (oldest first). If recording_date is missing, use transaction_date to order.
- Set sequence as 1-based index (1, 2, 3...).
- type must be one of: "SALE", "FINANCE", "RELEASE", "ASSIGNMENT", "NOTICE_OF_SALE", "OTHER"
- If any field is missing or cannot be reliably determined, set it to null (not an empty string).
- Parse dollar amounts as numbers only (e.g. "$380,000" -> 380000).
- Do not invent information that is clearly not present in the text.
- Always produce syntactically valid JSON with double quotes around all keys and string values.
- No trailing commas.

DOCUMENT TEXT START
${pdfText}
DOCUMENT TEXT END

Return only the JSON object. No extra text.`;

    const aiResponse = await axios.post(
      AI_ENDPOINT,
      {
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 8000,
        response_format: { type: "json_object" }
      },
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        }
      }
    );

    const aiData = aiResponse.data;

    let responseText;
    if (aiData.choices && aiData.choices.length > 0) {
      responseText = aiData.choices[0].message?.content || aiData.choices[0].text;
    } else if (aiData.predictions) {
      responseText = typeof aiData.predictions === 'string' 
        ? aiData.predictions 
        : JSON.stringify(aiData.predictions);
    } else {
      responseText = JSON.stringify(aiData);
    }

    try {
      const cleanedResponse = responseText.trim();
      const parsedData = JSON.parse(cleanedResponse);
      
      if (!parsedData.transactions || !Array.isArray(parsedData.transactions)) {
        throw new Error('AI response does not have valid transactions array');
      }

      const events = parsedData.transactions.map((txn: any) => ({
        date: txn.recording_date || txn.transaction_date || 'Unknown',
        type: txn.type || 'OTHER',
        description: txn.notes || `${txn.type} - ${txn.buyer || txn.seller || 'Unknown party'}`,
        amount: txn.amount ? `$${txn.amount.toLocaleString()}` : null,
        buyer: txn.buyer,
        seller: txn.seller,
        documentNumber: txn.document_number,
        transferType: txn.transfer_type,
        vesting: txn.vesting
      }));

      return {
        success: true,
        events,
        propertyAddress: parsedData.property_address,
        rawData: parsedData,
        rawResponse: responseText
      };
    } catch (parseError: any) {
      console.error('Failed to parse AI response as JSON:', parseError.message);
      console.error('Raw response:', responseText);
      return {
        success: false,
        error: 'Failed to parse AI response: ' + parseError.message,
        rawResponse: responseText
      };
    }
  } catch (error: any) {
    console.error('AI extraction error:', error.message);
    throw error;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address || !address.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Address parameter is required'
        },
        { status: 400 }
      );
    }

    console.log('Fetching deed history for address:', address);

    const deedData = await deedRepository.getDeedHistoryText(address);

    if (!deedData.found) {
      return NextResponse.json(
        {
          success: false,
          error: 'No deed history document found for this address',
          address
        },
        { status: 404 }
      );
    }

    console.log('Found deed document:', deedData.fileName);
    console.log('Text length:', deedData.text.length);

    const extraction = await extractDeedHistoryWithAI(deedData.text);

    if (!extraction.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to extract deed history from document',
          details: extraction.error,
          rawResponse: extraction.rawResponse
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      address,
      fileName: deedData.fileName,
      propertyAddress: extraction.propertyAddress,
      events: extraction.events,
      metadata: {
        documentFound: true,
        eventsCount: extraction.events.length,
        timestamp: new Date().toISOString(),
        pdfTextLength: deedData.text.length
      }
    });

  } catch (error: any) {
    console.error('Deed history error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve deed history',
        details: error.message
      },
      { status: 500 }
    );
  }
}
