import { NextRequest, NextResponse } from 'next/server';
import { Playbook } from '@/lib/types';
import jsPDF from 'jspdf';
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } from 'docx';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { playbook, county, address, format } = body;

    if (!playbook || !county) {
      return NextResponse.json(
        { error: 'Playbook and county are required' },
        { status: 400 }
      );
    }

    if (format === 'pdf') {
      return generatePDF(playbook, county, address);
    } else if (format === 'docx') {
      return generateWord(playbook, county, address);
    } else {
      return NextResponse.json(
        { error: 'Invalid format. Must be pdf or docx' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: 'Export failed' },
      { status: 500 }
    );
  }
}

function generatePDF(playbook: Playbook, county: string, address?: string) {
  const doc = new jsPDF();
  let yPos = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const leftMargin = 20;
  const rightMargin = 20;
  const maxWidth = pageWidth - leftMargin - rightMargin;

  // Helper function to add text with word wrap
  const addText = (text: string, size: number, style: 'normal' | 'bold' = 'normal', color: [number, number, number] = [0, 0, 0]) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', style);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth);
    
    lines.forEach((line: string) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(line, leftMargin, yPos);
      yPos += size * 0.5;
    });
    yPos += 3;
  };

  const addSpace = (space: number = 5) => {
    yPos += space;
  };

  // Title
  doc.setFillColor(37, 99, 235); // Blue
  doc.rect(0, 0, pageWidth, 35, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Recording Gap Radar', leftMargin, 15);
  doc.setFontSize(12);
  doc.text('Underwriting Playbook & Risk Analysis', leftMargin, 25);

  yPos = 45;
  doc.setTextColor(0, 0, 0);

  // Header Info
  addText(`County: ${county}, California`, 16, 'bold');
  if (address) {
    addText(`Property: ${address}`, 11);
  }
  addText(`Generated: ${new Date(playbook.generatedAt).toLocaleString()}`, 10);
  addSpace(10);

  // Risk Score Summary
  const riskLevel = playbook.riskScore.level.toUpperCase();
  const riskColor: [number, number, number] = 
    playbook.riskScore.level === 'low' ? [16, 185, 129] :
    playbook.riskScore.level === 'medium' ? [245, 158, 11] : [239, 68, 68];
  
  addText('GAP RISK ASSESSMENT', 14, 'bold');
  addText(`Risk Score: ${playbook.riskScore.overall}/100`, 12, 'bold');
  addText(`Risk Level: ${riskLevel}`, 12, 'bold', riskColor);
  addSpace(5);

  // Bringdown Cadence
  addText('RECOMMENDED BRINGDOWN CADENCE', 14, 'bold');
  addText(`Execute bringdown within ${playbook.bringdownCadence.hoursBeforeClose} hours of closing`, 11, 'bold');
  addText(playbook.bringdownCadence.description, 10);
  addSpace(5);

  addText('Checkdown Timeline:', 11, 'bold');
  playbook.bringdownCadence.checkpoints.forEach((checkpoint, index) => {
    addText(`${index + 1}. ${checkpoint}`, 9);
  });
  addSpace(10);

  // Recommendations
  addText('ACTION ITEMS', 14, 'bold');
  playbook.recommendations.forEach((rec, index) => {
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }
    
    const priorityColor: [number, number, number] =
      rec.priority === 'critical' ? [239, 68, 68] :
      rec.priority === 'high' ? [249, 115, 22] :
      rec.priority === 'medium' ? [234, 179, 8] : [59, 130, 246];
    
    addText(`${index + 1}. [${rec.priority.toUpperCase()}] ${rec.action}`, 10, 'bold', priorityColor);
    addText(`   Rationale: ${rec.rationale}`, 9);
    addSpace(3);
  });
  addSpace(10);

  // Escalation Triggers
  if (yPos > 200) {
    doc.addPage();
    yPos = 20;
  }
  
  addText('ESCALATION TRIGGERS', 14, 'bold');
  addText('Escalate to senior underwriter if:', 10);
  playbook.escalationTriggers.forEach((trigger) => {
    addText(`• ${trigger}`, 9);
  });
  addSpace(10);

  // Affidavit Templates Summary
  if (playbook.affidavitTemplates.length > 0) {
    if (yPos > 220) {
      doc.addPage();
      yPos = 20;
    }
    
    addText('RECOMMENDED DOCUMENTATION', 14, 'bold');
    playbook.affidavitTemplates.forEach((template) => {
      addText(template.name, 11, 'bold');
      addText(template.purpose, 9);
      addText(`Required fields: ${template.requiredFields.join(', ')}`, 8);
      addSpace(5);
    });
  }

  // Footer
  const totalPages = doc.internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    doc.text('Recording Gap Radar - For underwriting guidance only', pageWidth / 2, doc.internal.pageSize.getHeight() - 5, { align: 'center' });
  }

  const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
  
  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="gap-radar-playbook-${county.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.pdf"`
    }
  });
}

async function generateWord(playbook: Playbook, county: string, address?: string) {
  const sections = [];

  // Title and Header
  sections.push(
    new Paragraph({
      text: 'Recording Gap Radar',
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 }
    }),
    new Paragraph({
      text: 'Underwriting Playbook & Risk Analysis',
      heading: HeadingLevel.HEADING_2,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 }
    })
  );

  // Property Info
  sections.push(
    new Paragraph({
      children: [
        new TextRun({ text: 'County: ', bold: true }),
        new TextRun(`${county}, California`)
      ],
      spacing: { after: 100 }
    })
  );

  if (address) {
    sections.push(
      new Paragraph({
        children: [
          new TextRun({ text: 'Property: ', bold: true }),
          new TextRun(address)
        ],
        spacing: { after: 100 }
      })
    );
  }

  sections.push(
    new Paragraph({
      children: [
        new TextRun({ text: 'Generated: ', bold: true }),
        new TextRun(new Date(playbook.generatedAt).toLocaleString())
      ],
      spacing: { after: 400 }
    })
  );

  // Risk Assessment
  sections.push(
    new Paragraph({
      text: 'GAP RISK ASSESSMENT',
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 400, after: 200 }
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `Risk Score: ${playbook.riskScore.overall}/100`, bold: true, size: 24 })
      ],
      spacing: { after: 100 }
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `Risk Level: ${playbook.riskScore.level.toUpperCase()}`, bold: true, size: 24 })
      ],
      spacing: { after: 400 }
    })
  );

  // Bringdown Cadence
  sections.push(
    new Paragraph({
      text: 'RECOMMENDED BRINGDOWN CADENCE',
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 400, after: 200 }
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `Execute bringdown within ${playbook.bringdownCadence.hoursBeforeClose} hours of closing`, bold: true })
      ],
      spacing: { after: 100 }
    }),
    new Paragraph({
      text: playbook.bringdownCadence.description,
      spacing: { after: 200 }
    }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Checkdown Timeline:', bold: true })
      ],
      spacing: { after: 100 }
    })
  );

  playbook.bringdownCadence.checkpoints.forEach((checkpoint, index) => {
    sections.push(
      new Paragraph({
        text: `${index + 1}. ${checkpoint}`,
        spacing: { after: 100 }
      })
    );
  });

  // Action Items
  sections.push(
    new Paragraph({
      text: 'ACTION ITEMS',
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 400, after: 200 }
    })
  );

  playbook.recommendations.forEach((rec, index) => {
    sections.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${index + 1}. [${rec.priority.toUpperCase()}] `, bold: true }),
          new TextRun({ text: rec.action, bold: true })
        ],
        spacing: { after: 100 }
      }),
      new Paragraph({
        text: `   Rationale: ${rec.rationale}`,
        spacing: { after: 200 }
      })
    );
  });

  // Escalation Triggers
  sections.push(
    new Paragraph({
      text: 'ESCALATION TRIGGERS',
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 400, after: 200 }
    }),
    new Paragraph({
      text: 'Escalate to senior underwriter if:',
      spacing: { after: 100 }
    })
  );

  playbook.escalationTriggers.forEach((trigger) => {
    sections.push(
      new Paragraph({
        text: `• ${trigger}`,
        spacing: { after: 100 }
      })
    );
  });

  // Affidavit Templates
  if (playbook.affidavitTemplates.length > 0) {
    sections.push(
      new Paragraph({
        text: 'RECOMMENDED DOCUMENTATION',
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
      })
    );

    playbook.affidavitTemplates.forEach((template) => {
      sections.push(
        new Paragraph({
          text: template.name,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 100 }
        }),
        new Paragraph({
          children: [
            new TextRun({ text: template.purpose, italics: true })
          ],
          spacing: { after: 100 }
        }),
        new Paragraph({
          children: [
            new TextRun({ text: 'Required fields: ', bold: true }),
            new TextRun(template.requiredFields.join(', '))
          ],
          spacing: { after: 200 }
        }),
        new Paragraph({
          children: [
            new TextRun({ text: 'Template:', bold: true })
          ],
          spacing: { after: 100 }
        }),
        new Paragraph({
          text: template.template,
          spacing: { after: 300 }
        })
      );
    });
  }

  // Footer
  sections.push(
    new Paragraph({
      text: '---',
      alignment: AlignmentType.CENTER,
      spacing: { before: 400, after: 100 }
    }),
    new Paragraph({
      text: 'Recording Gap Radar - For underwriting guidance only',
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 }
    })
  );

  const doc = new Document({
    sections: [{
      properties: {},
      children: sections
    }]
  });

  const buffer = await Packer.toBuffer(doc);

  return new NextResponse(Buffer.from(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="gap-radar-playbook-${county.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.docx"`
    }
  });
}

