import { NextResponse } from 'next/server';
const axios = require('axios');
const { getAccessToken } = require('../../../../lib/utils/tokenManager');
const fs = require('fs').promises;
const path = require('path');

const AI_ENDPOINT = 'https://adb-4052692036604000.0.azuredatabricks.net/serving-endpoints/endpoint-bridge-unit-service-4-1/invocations';
const AI_RESULTS_DIR = path.join(process.cwd(), 'app/data/ai_analysis_results');

function buildRiskAnalysisPrompt(address: string, infrastructureData: any) {
  let prompt = `Analyze the following property infrastructure data for: ${address}\n\n`;

  console.log('📊 Infrastructure Data Keys:', Object.keys(infrastructureData || {}));
  
  if (infrastructureData && Object.keys(infrastructureData).length > 0) {
    prompt += `INFRASTRUCTURE DATA (within 5km radius):\n`;
    
    let totalRailways = 0;
    let totalRivers = 0;
    let totalLakes = 0;
    let totalMining = 0;
    let totalMaterials = 0;
    let totalOilGas = 0;
    let totalTribal = 0;
    let totalBiaTrust = 0;
    
    if (infrastructureData.railways) {
      totalRailways = infrastructureData.railways.count ?? infrastructureData.railways.features?.length ?? 0;
      prompt += `- Railway lines: ${totalRailways}\n`;
      if (totalRailways > 0) {
        prompt += `  ✓ POSITIVE: ${totalRailways > 3 ? 'Excellent' : totalRailways > 1 ? 'Good' : 'Limited'} railway access for transportation and connectivity\n`;
      }
    }
    
    if (infrastructureData.rivers) {
      totalRivers = infrastructureData.rivers.count ?? infrastructureData.rivers.features?.length ?? 0;
      prompt += `- Natural water features (rivers/streams): ${totalRivers}\n`;
      if (totalRivers > 0) {
        prompt += `  ✓ POSITIVE: ${totalRivers > 2 ? 'Multiple' : totalRivers === 1 ? 'One' : 'No'} natural water features providing scenic value and recreation\n`;
      }
    }
    
    if (infrastructureData.lakes) {
      totalLakes = infrastructureData.lakes.count ?? infrastructureData.lakes.features?.length ?? 0;
      prompt += `- Lakes and ponds: ${totalLakes}\n`;
      if (totalLakes > 0) {
        prompt += `  ✓ POSITIVE: ${totalLakes > 1 ? 'Multiple' : 'One'} lake${totalLakes > 1 ? 's' : ''} nearby - potential waterfront value and recreation\n`;
      }
    }
    
    if (infrastructureData.mining) {
      totalMining = infrastructureData.mining.count ?? infrastructureData.mining.features?.length ?? 0;
      prompt += `- Mining claims: ${totalMining}\n`;
      if (totalMining > 0) {
        prompt += `  ⚠️ RISK: ${totalMining} mining claim${totalMining > 1 ? 's' : ''} - potential for noise, environmental concerns, mineral rights issues\n`;
      }
    }
    
    if (infrastructureData.materials) {
      totalMaterials = infrastructureData.materials.count ?? infrastructureData.materials.features?.length ?? 0;
      prompt += `- Mineral materials extraction sites: ${totalMaterials}\n`;
      if (totalMaterials > 0) {
        prompt += `  ⚠️ RISK: ${totalMaterials} materials site${totalMaterials > 1 ? 's' : ''} - potential for dust, noise, truck traffic from extraction operations\n`;
      }
    }
    
    if (infrastructureData.oilgas) {
      totalOilGas = infrastructureData.oilgas.count ?? infrastructureData.oilgas.features?.length ?? 0;
      prompt += `- Oil & gas leases: ${totalOilGas}\n`;
      if (totalOilGas > 0) {
        prompt += `  ⚠️ RISK: ${totalOilGas} oil/gas lease${totalOilGas > 1 ? 's' : ''} - potential for drilling, industrial operations, environmental impacts\n`;
      }
    }
    
    if (infrastructureData.tribal) {
      totalTribal = infrastructureData.tribal.count ?? infrastructureData.tribal.features?.length ?? 0;
      prompt += `- Tribal lands nearby: ${totalTribal > 0 ? 'Yes' : 'No'}\n`;
      if (totalTribal > 0) {
        prompt += `  ℹ️ Note: Property near tribal land - potential unique land use considerations, cultural significance\n`;
      }
    }
    
    if (infrastructureData.biatrust) {
      totalBiaTrust = infrastructureData.biatrust.count ?? infrastructureData.biatrust.features?.length ?? 0;
      prompt += `- BIA trust/restricted lands: ${totalBiaTrust > 0 ? 'Yes' : 'No'}\n`;
      if (totalBiaTrust > 0) {
        prompt += `  ⚠️ Note: ${totalBiaTrust} BIA trust land${totalBiaTrust > 1 ? 's' : ''} nearby - federal trust status may affect development, jurisdiction\n`;
      }
    }
    
    prompt += `\nSUMMARY:\n`;
    prompt += `- Positive features: ${totalRailways} railway${totalRailways !== 1 ? 's' : ''}, ${totalRivers} river${totalRivers !== 1 ? 's' : ''}/stream${totalRivers !== 1 ? 's' : ''}, ${totalLakes} lake${totalLakes !== 1 ? 's' : ''}/pond${totalLakes !== 1 ? 's' : ''}\n`;
    prompt += `- Risk factors: ${totalMining} mining claim${totalMining !== 1 ? 's' : ''}, ${totalMaterials} materials site${totalMaterials !== 1 ? 's' : ''}, ${totalOilGas} oil/gas lease${totalOilGas !== 1 ? 's' : ''}\n`;
    if (totalTribal > 0 || totalBiaTrust > 0) {
      prompt += `- Land restrictions: ${totalTribal > 0 ? 'Tribal lands nearby' : ''} ${totalBiaTrust > 0 ? 'BIA trust lands nearby' : ''}\n`;
    }
    
    prompt += '\n';
  } else {
    prompt += `INFRASTRUCTURE DATA: No infrastructure data available\n\n`;
  }

  prompt += `Based on this infrastructure data, provide a comprehensive property analysis in the following JSON format:

{
  "overallScore": <number from 0-100, where LOWER is better property value/desirability>,
  "overallLevel": "<Excellent|Good|Fair|Concerning|High Risk>",
  "summary": "<2-3 sentence executive summary highlighting property strengths, key infrastructure features, and any notable risks>",
  "infrastructureScore": <0-100, where LOWER score = fewer industrial/extraction activities = better property>,
  "infrastructureLevel": "<Excellent|Good|Fair|Concerning|High Risk>",
  "infrastructureDescription": "<3-4 sentences analyzing infrastructure: positive features (railways, water, lakes) vs. negative features (mining, materials extraction, oil/gas operations, tribal/trust land restrictions)>",
  "keyFindings": [
    "<Specific finding about infrastructure with exact numbers (e.g., '3 railway lines within 5km')>",
    "<Specific finding about natural features (lakes, rivers) with counts (e.g., '2 lakes detected within 5km')>",
    "<Specific finding about industrial/extraction activities if any (e.g., 'No mining or oil/gas operations detected')>",
    "<Any other notable findings from the data>"
  ],
  "recommendations": [
    "<Actionable recommendation for property buyers/investors based on infrastructure strengths>",
    "<Recommendation regarding any industrial/extraction operations if present>",
    "<Recommendation about risk mitigation if earthquake/weather/flood/environmental risks exist>",
    "<General recommendation for due diligence or property inspection>"
  ]
}

CRITICAL SCORING INSTRUCTIONS:

1. INFRASTRUCTURE SCORING (LOWER IS BETTER):
   - 0-20: Excellent - No industrial activities, great natural features (lakes, railways, water features)
   - 21-40: Good - Minimal industrial activities, good amenities
   - 41-60: Fair - Some industrial activities OR tribal/trust land restrictions
   - 61-80: Concerning - Multiple mining/extraction operations nearby
   - 81-100: High Risk - Heavy industrial (oil/gas + mining + materials extraction)

2. OVERALL SCORE CALCULATION:
   - Should be equal to or very close to infrastructureScore since infrastructure is the only data available
   - Consider both positive factors (railways, lakes, rivers) and negative factors (mining, oil/gas, materials extraction)
   - Weight natural amenities positively and industrial operations negatively

IMPORTANT NOTES:
- **USE EXACT NUMBERS FROM THE SUMMARY ABOVE** - Do not make up numbers or say "No reported" when data shows features exist
- If the data shows "3 lakes" or "2 rivers", YOU MUST mention those exact numbers in your analysis and keyFindings
- Focus exclusively on infrastructure data provided in the SUMMARY section
- All scores must be integers between 0-100
- Levels: "Excellent" (0-20), "Good" (21-40), "Fair" (41-60), "Concerning" (61-80), "High Risk" (81-100)
- Use exact numbers from the data provided (e.g., "3 railway lines", "2 lakes", "5 mining claims")
- Positive features: railways, rivers, lakes (improve property value)
- Negative features: mining, materials extraction, oil/gas leases (reduce property value)
- Neutral/context-dependent: tribal lands, BIA trust lands (note restrictions)
- **CRITICAL**: In keyFindings, report the ACTUAL counts shown in the SUMMARY (e.g., if lakes=2, say "2 lakes detected within 5km")
- **NEVER say "No lakes" or "No rivers" if the SUMMARY shows count > 0**
- Ensure valid JSON with no trailing commas`;

  return prompt;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { address, infrastructureData } = body;

    if (!address) {
      return NextResponse.json(
        {
          success: false,
          error: 'Address is required'
        },
        { status: 400 }
      );
    }

    console.log('🤖 Generating AI infrastructure analysis for:', address);

    if (!process.env.AZURE_CLIENT_ID || !process.env.AZURE_CLIENT_SECRET) {
      return NextResponse.json(
        {
          success: false,
          error: 'Azure credentials not configured'
        },
        { status: 500 }
      );
    }

    const prompt = buildRiskAnalysisPrompt(address, infrastructureData);
    
    console.log('📝 Generated prompt (first 1000 chars):', prompt.substring(0, 1000) + '...');
    
    const accessToken = await getAccessToken();

    const aiResponse = await axios.post(
      AI_ENDPOINT,
      {
        messages: [
          {
            role: "system",
            content: "You are a professional property analyst specializing in infrastructure assessment. Provide clear, concise, and actionable analysis based on infrastructure features, amenities, and nearby industrial activities."
          },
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
        },
        timeout: 60000
      }
    );

    const aiData = aiResponse.data;

    let responseText;
    if (aiData.choices && aiData.choices.length > 0) {
      responseText = aiData.choices[0].message?.content || aiData.choices[0].text;
    } else {
      responseText = JSON.stringify(aiData);
    }

    const analysis = JSON.parse(responseText);

    console.log('✅ AI risk analysis generated');

    const result = {
      success: true,
      address,
      analysis: {
        overallScore: analysis.overallScore || analysis.overallRisk?.score || 0,
        overallLevel: analysis.overallLevel || analysis.overallRisk?.level || 'Unknown',
        summary: analysis.summary || '',
        infrastructureScore: analysis.infrastructureScore || analysis.infrastructureRisk?.score || 0,
        infrastructureLevel: analysis.infrastructureLevel || analysis.infrastructureRisk?.level || 'Unknown',
        infrastructureDescription: analysis.infrastructureDescription || analysis.infrastructureRisk?.description || '',
        recommendations: analysis.recommendations || [],
        keyFindings: analysis.keyFindings || []
      },
      metadata: {
        generatedAt: new Date().toISOString(),
        dataSourcesUsed: {
          infrastructure: !!infrastructureData
        }
      }
    };

    try {
      await fs.mkdir(AI_RESULTS_DIR, { recursive: true });

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const safeAddress = address.replace(/[^a-z0-9]/gi, '_').substring(0, 50);
      const filename = `${safeAddress}_${timestamp}.json`;
      const filepath = path.join(AI_RESULTS_DIR, filename);

      await fs.writeFile(filepath, JSON.stringify(result, null, 2), 'utf-8');
      
      console.log(`💾 AI analysis saved to: ${filename}`);
      
      (result as any).savedTo = filename;
    } catch (saveError) {
      console.error('Warning: Failed to save AI analysis to file:', (saveError as any).message);
    }

    return NextResponse.json(result);

  } catch (error: any) {
    console.error('❌ AI Risk Analysis Error:', error.message);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate risk analysis',
        details: error.message
      },
      { status: 500 }
    );
  }
}
