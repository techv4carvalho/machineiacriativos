
import { PDFDocument, rgb, PDFFont, PDFPage, StandardFonts } from 'pdf-lib';
import { Project, CalendarPost } from '@/types';
import fontkit from '@pdf-lib/fontkit';

// Helper to sanitize text
const cleanText = (text: string) => {
    if (!text) return '';
    return text;
};

// Function to wrap text and return the new Y position
const drawWrappedText = (
  text: string,
  x: number,
  y: number,
  font: PDFFont,
  size: number,
  maxWidth: number,
  page: PDFPage,
  lineHeight: number,
  color = rgb(0, 0, 0)
): number => {
  const paragraphs = text.split(/\r?\n/);
  let currentY = y;

  paragraphs.forEach((paragraph) => {
    const words = paragraph.split(' ');
    let line = '';

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const testWidth = font.widthOfTextAtSize(testLine, size);
      
      if (testWidth > maxWidth && n > 0) {
        page.drawText(line, { x, y: currentY, size, font, color });
        line = words[n] + ' ';
        currentY -= lineHeight;
      } else {
        line = testLine;
      }
    }
    page.drawText(line, { x, y: currentY, size, font, color });
    currentY -= lineHeight;
  });
  
  return currentY;
};

export const generateCalendarPDF = async (project: Project) => {
  try {
    const pdfDoc = await PDFDocument.create();
    
    // Register fontkit
    // pdfDoc.registerFontkit(fontkit);

    // Load Fonts (Reverted to Standard Helvetica)
    const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Colors
    const primaryColor = rgb(0.1, 0.1, 0.1); 
    const secondaryColor = rgb(0.3, 0.3, 0.3);
    const redColor = rgb(0.4, 0.2, 0.6);
    const containerBg = rgb(0.97, 0.97, 0.97);
    const containerBorder = rgb(0.9, 0.9, 0.9);

    // --- Cover Page ---
    let page = pdfDoc.addPage();
    let { width, height } = page.getSize();
    const margin = 50;
    const contentWidth = width - (margin * 2);
    let y = height - margin;

    // Header Project Name
    page.drawText(project.name, {
      x: margin,
      y,
      size: 24,
      font: boldFont,
      color: primaryColor,
    });
    y -= 30;

    // Date
    page.drawText(`Gerado em: ${new Date().toLocaleDateString()}`, {
      x: margin,
      y,
      size: 10,
      font: regularFont,
      color: secondaryColor,
    });
    y -= 40;

    // Strategy Section Title
    page.drawText('Estratégia do Projeto', {
      x: margin,
      y,
      size: 16,
      font: boldFont,
      color: primaryColor,
    });
    y -= 25;

    // Positioning
    const positioning = (project as any).selectedPositioning?.title || 'N/A';
    page.drawText('Posicionamento:', { x: margin, y, size: 11, font: boldFont, color: primaryColor });
    const posLabelWidth = boldFont.widthOfTextAtSize('Posicionamento: ', 11);
    
    // Check if positioning text fits on same line? No, let's wrap it properly below or next to it if short.
    // Let's put it on the next line for safety with long texts
    y -= 15;
    y = drawWrappedText(cleanText(positioning), margin, y, regularFont, 11, contentWidth, page, 16, secondaryColor);
    y -= 20;

    // Themes
    page.drawText('Temas:', { x: margin, y, size: 11, font: boldFont, color: primaryColor });
    y -= 15;
    const themes = (project as any).selectedThemes || [];
    themes.forEach((theme: string) => {
        y = drawWrappedText(`- ${cleanText(theme)}`, margin + 10, y, regularFont, 11, contentWidth - 10, page, 16, secondaryColor);
        y -= 5;
    });

    y -= 20; // Extra space after strategy

    // --- Posts Section ---
    if (!project.calendar || project.calendar.length === 0) {
        y -= 20;
        page.drawText('Nenhum post gerado para este calendário.', {
            x: margin,
            y,
            size: 12,
            font: regularFont,
            color: rgb(0.8, 0, 0),
        });
    } else {
        const postsPerPage = 2;
        // Start listing posts from index 0
        let currentPostIndex = 0;
        
        // We might need a new page immediately if Strategy took too much space
        if (y < 400) { // arbitrary threshold to ensure at least one post fits nicely
            page = pdfDoc.addPage();
            y = height - margin;
        }

        while (currentPostIndex < project.calendar.length) {
            // Check if we need to start a completely new page (for logic simplicity, we try to fit 2 per page)
            // But if we seek strict "2 per page", we should track how many we added to this page.
            // Let's implement dynamic flow but respecting the request for specific density.
            // Actually, "ensure 2 contents per page" usually means "Don't cram more, but fit 2 comfortably".

            // Since content varies, strict 2 per page might leave huge gaps or overflow.
            // Let's try to fit nicely, and if space running low, break page.
            
            // Re-eval strategy: The user explicitly asked to "garantir 2 conteúdos por página". 
            // So we force a page break every 2 items, OR on first item if page is nearly full.
            
            // Loop for up to 2 items on the current page
            let itemsOnPage = 0;
            
            while (itemsOnPage < postsPerPage && currentPostIndex < project.calendar.length) {
                const post = project.calendar[currentPostIndex];
                
                // Estimate height needed? It's hard without calculating. 
                // Let's assume a post takes roughly half a page (350-400px).
                // If y < 350, we might risk cutting it. 
                if (y < 250) { 
                    page = pdfDoc.addPage();
                    y = height - margin;
                    itemsOnPage = 0; // Reset for new page
                }

                const postStartY = y;
                
                // Post Header (Day/Format) - Simple Clean Design
                const dayText = post.day || `Dia ${currentPostIndex + 1}`;
                const formatText = post.postContent?.formato || 'Post';
                
                // Draw a simple line separator above the post
                page.drawLine({
                    start: { x: margin, y: y },
                    end: { x: width - margin, y: y },
                    thickness: 1,
                    color: rgb(0.9, 0.9, 0.9),
                });
                y -= 25;

                page.drawText(`${cleanText(dayText)} - ${cleanText(formatText).toUpperCase()}`, {
                    x: margin,
                    y,
                    size: 11,
                    font: boldFont,
                    color: redColor,
                });
                y -= 30;

                // Title
                page.drawText('Título:', { x: margin, y, size: 10, font: boldFont, color: primaryColor });
                y -= 15;
                y = drawWrappedText(cleanText(post.postTitle), margin, y, boldFont, 12, contentWidth, page, 16, primaryColor);
                y -= 20;

                // Estrutura
                if (post.postContent?.estrutura) {
                    page.drawText('Estrutura Visual / Roteiro:', { x: margin, y, size: 10, font: boldFont, color: primaryColor });
                    y -= 15;
                    y = drawWrappedText(cleanText(post.postContent.estrutura), margin, y, regularFont, 10, contentWidth, page, 14, secondaryColor);
                    y -= 20;
                }

                // Legenda
                if (post.postContent?.legenda) {
                    page.drawText('Legenda Sugerida:', { x: margin, y, size: 10, font: boldFont, color: primaryColor });
                    y -= 15;
                    y = drawWrappedText(cleanText(post.postContent.legenda), margin, y, regularFont, 10, contentWidth, page, 14, secondaryColor);
                    y -= 20;
                }

                // Hashtags
                if (post.hashtags?.length) {
                    page.drawText('Hashtags:', { x: margin, y, size: 10, font: boldFont, color: primaryColor });
                    y -= 15;
                    y = drawWrappedText(post.hashtags.join(' '), margin, y, regularFont, 10, contentWidth, page, 14, redColor);
                }

                y -= 30; // Spacing after post
                itemsOnPage++;
                currentPostIndex++;
            }
        }
    }

    const pdfBytes = await pdfDoc.save();
    
    // Trigger download
    const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${project.name.replace(/\s+/g, '_')}_Calendario.pdf`;
    link.click();

  } catch (error) {
    console.error("Error generating PDF:", error);
    alert("Erro ao gerar PDF. Verifique o console.");
  }
};

// Helper for loose height calculation
const measureWrappedTextHeight = (
  text: string, 
  font: PDFFont, 
  size: number, 
  maxWidth: number, 
  lineHeight: number
): number => {
    if (!text) return 0;
    const paragraphs = text.split(/\r?\n/);
    let totalLines = 0;

    paragraphs.forEach((paragraph) => {
        const words = paragraph.split(' ');
        let line = '';
        totalLines++; // First line of paragraph
        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const testWidth = font.widthOfTextAtSize(testLine, size);
            if (testWidth > maxWidth && n > 0) {
                line = words[n] + ' ';
                totalLines++;
            } else {
                line = testLine;
            }
        }
    });
    return totalLines * lineHeight;
}
