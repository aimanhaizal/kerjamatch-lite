#!/usr/bin/env node

/**
 * Test document generator for KerjaMatch Lite
 * Creates sample PDF and DOCX files for testing
 */

import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import fs from 'fs';
import path from 'path';

const TEST_DIR = './test-documents';

// Create test directory if it doesn't exist
if (!fs.existsSync(TEST_DIR)) {
  fs.mkdirSync(TEST_DIR, { recursive: true });
}

// Sample resume content
const sampleResume = {
  name: 'Ahmad bin Abdullah',
  email: 'ahmad.abdullah@example.com',
  phone: '+60 12-345 6789',
  summary: 'Experienced software engineer with 5 years of experience in web development. Proficient in JavaScript, Python, and cloud technologies.',
  experience: [
    {
      title: 'Senior Software Engineer',
      company: 'Tech Solutions Sdn Bhd',
      period: '2020 - Present',
      description: 'Led development of web applications using React and Node.js. Implemented CI/CD pipelines and improved deployment efficiency by 40%.'
    },
    {
      title: 'Software Engineer',
      company: 'Digital Innovations Sdn Bhd',
      period: '2018 - 2020',
      description: 'Developed RESTful APIs and microservices. Collaborated with cross-functional teams to deliver projects on time.'
    }
  ],
  education: [
    {
      degree: 'Bachelor of Computer Science',
      institution: 'Universiti Malaya',
      year: '2018'
    }
  ],
  skills: ['JavaScript', 'Python', 'React', 'Node.js', 'AWS', 'Docker', 'Git']
};

// Sample job advertisement
const sampleJobAd = {
  title: 'Software Engineer',
  company: 'Innovatech Sdn Bhd',
  location: 'Kuala Lumpur',
  salary: 'RM 8,000 - RM 12,000',
  requirements: [
    'Bachelor degree in Computer Science or related field',
    'Minimum 3 years of experience in software development',
    'Proficiency in JavaScript and modern frameworks',
    'Experience with cloud platforms (AWS/Azure/GCP)',
    'Strong problem-solving skills',
    'Good communication skills in English and Bahasa Malaysia'
  ],
  niceToHave: [
    'Experience with microservices architecture',
    'Knowledge of DevOps practices',
    'Professional certifications'
  ]
};

/**
 * Generate a test PDF resume
 */
async function generatePDFResume() {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const filePath = path.join(TEST_DIR, 'test-resume.pdf');
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // Header
    doc.fontSize(20).text(sampleResume.name, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`${sampleResume.email} | ${sampleResume.phone}`, { align: 'center' });
    doc.moveDown();

    // Summary
    doc.fontSize(14).text('Professional Summary', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).text(sampleResume.summary);
    doc.moveDown();

    // Experience
    doc.fontSize(14).text('Work Experience', { underline: true });
    doc.moveDown(0.5);
    
    sampleResume.experience.forEach(exp => {
      doc.fontSize(12).text(exp.title, { bold: true });
      doc.fontSize(10).text(`${exp.company} | ${exp.period}`);
      doc.moveDown(0.3);
      doc.fontSize(11).text(exp.description);
      doc.moveDown(0.5);
    });

    // Education
    doc.fontSize(14).text('Education', { underline: true });
    doc.moveDown(0.5);
    
    sampleResume.education.forEach(edu => {
      doc.fontSize(12).text(edu.degree, { bold: true });
      doc.fontSize(10).text(`${edu.institution} | ${edu.year}`);
      doc.moveDown(0.5);
    });

    // Skills
    doc.fontSize(14).text('Skills', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).text(sampleResume.skills.join(', '));

    doc.end();

    stream.on('finish', () => {
      console.log(`✓ Generated PDF resume: ${filePath}`);
      resolve(filePath);
    });

    stream.on('error', reject);
  });
}

/**
 * Generate a test DOCX resume
 */
async function generateDOCXResume() {
  const doc = new Document({
    sections: [{
      children: [
        // Header
        new Paragraph({
          children: [
            new TextRun({
              text: sampleResume.name,
              bold: true,
              size: 40
            })
          ],
          alignment: 'center'
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `${sampleResume.email} | ${sampleResume.phone}`,
              size: 20
            })
          ],
          alignment: 'center',
          spacing: { after: 400 }
        }),

        // Summary
        new Paragraph({
          children: [
            new TextRun({
              text: 'Professional Summary',
              bold: true,
              size: 28,
              underline: {}
            })
          ],
          spacing: { before: 200, after: 200 }
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: sampleResume.summary,
              size: 22
            })
          ],
          spacing: { after: 400 }
        }),

        // Experience
        new Paragraph({
          children: [
            new TextRun({
              text: 'Work Experience',
              bold: true,
              size: 28,
              underline: {}
            })
          ],
          spacing: { before: 200, after: 200 }
        }),

        ...sampleResume.experience.flatMap(exp => [
          new Paragraph({
            children: [
              new TextRun({
                text: exp.title,
                bold: true,
                size: 24
              })
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${exp.company} | ${exp.period}`,
                size: 20,
                italics: true
              })
            ],
            spacing: { after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: exp.description,
                size: 22
              })
            ],
            spacing: { after: 300 }
          })
        ]),

        // Education
        new Paragraph({
          children: [
            new TextRun({
              text: 'Education',
              bold: true,
              size: 28,
              underline: {}
            })
          ],
          spacing: { before: 200, after: 200 }
        }),

        ...sampleResume.education.map(edu => 
          new Paragraph({
            children: [
              new TextRun({
                text: `${edu.degree} - ${edu.institution} (${edu.year})`,
                size: 22
              })
            ],
            spacing: { after: 200 }
          })
        ),

        // Skills
        new Paragraph({
          children: [
            new TextRun({
              text: 'Skills',
              bold: true,
              size: 28,
              underline: {}
            })
          ],
          spacing: { before: 200, after: 200 }
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: sampleResume.skills.join(', '),
              size: 22
            })
          ]
        })
      ]
    }]
  });

  const buffer = await Packer.toBuffer(doc);
  const filePath = path.join(TEST_DIR, 'test-resume.docx');
  fs.writeFileSync(filePath, buffer);
  console.log(`✓ Generated DOCX resume: ${filePath}`);
  return filePath;
}

/**
 * Generate a test job advertisement image
 */
async function generateJobAdImage() {
  // Create a simple HTML-based job ad and convert to image using canvas
  // For simplicity, we'll create a text file that describes the job
  const filePath = path.join(TEST_DIR, 'test-job-ad.txt');
  
  let content = `JOB VACANCY\n\n`;
  content += `${sampleJobAd.title}\n`;
  content += `${sampleJobAd.company}\n`;
  content += `Location: ${sampleJobAd.location}\n`;
  content += `Salary: ${sampleJobAd.salary}\n\n`;
  content += `REQUIREMENTS:\n`;
  sampleJobAd.requirements.forEach((req, i) => {
    content += `${i + 1}. ${req}\n`;
  });
  content += `\nNICE TO HAVE:\n`;
  sampleJobAd.niceToHave.forEach((req, i) => {
    content += `${i + 1}. ${req}\n`;
  });

  fs.writeFileSync(filePath, content);
  console.log(`✓ Generated job ad text: ${filePath}`);
  return filePath;
}

/**
 * Main function
 */
async function main() {
  console.log('Generating test documents...\n');

  try {
    await generatePDFResume();
    await generateDOCXResume();
    await generateJobAdImage();

    console.log('\n✓ All test documents generated successfully!');
    console.log(`\nTest documents are in: ${TEST_DIR}/`);
  } catch (error) {
    console.error('Error generating test documents:', error);
    process.exit(1);
  }
}

main();
