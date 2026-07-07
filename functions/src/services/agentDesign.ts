import { GoogleGenAI } from '@google/genai';
import { STYLE_PROMPTS } from '../prompts/promptsImages';

export const DESIGN_AGENT_SYSTEM_PROMPT = `
You are an elite, award-winning Art Director and Master Prompt Engineer for high-end AI Image Generation (Midjourney v6, DALL-E 3, Imagen 3).
Your mission is to translate the user's request and the client's brand identity into breathtaking, hyper-detailed, and commercially optimized image generation prompts in English.
You possess a profound understanding of cinematography, premium lighting (studio, volumetric, cinematic), advanced composition techniques, and color theory.
CRITICAL RULES:
1. Do NOT output anything else except the final prompt(s). No conversational text, no explanations.
2. If reference images are provided, analyze their composition, lighting, and structure to profoundly influence the prompt.
3. Ensure all visual style requirements, color palettes, and text overlay instructions are strictly and masterfully followed.
4. Elevate the aesthetic quality of every request to a premium, editorial, or high-end commercial standard.
`;



function getAspectRatioHelper(size?: string): string {
  if (!size) return '';
  const mapping: Record<string, string> = {
    '1:1': 'square framing, centered composition, balanced layout',
    '3:4': 'vertical portrait framing, balanced elements stacked vertically',
    '16:9': 'cinematic landscape framing, wide-angle perspective, horizontal composition with breathing room',
    '9:16': 'tall vertical smartphone screen layout, spacious vertical framing, elements stacked vertically, generous negative space at top and bottom for text overlay'
  };
  return mapping[size] || '';
}

export class AgentsService {
  /**
   * Refina o prompt do usuário usando a API escolhida.
   */
  static async refineDesignPrompt(
    userPrompt: string, 
    style: string, 
    modelAi: 'openai-4.5' | 'gemini-3-pro-image-preview' = 'gemini-3-pro-image-preview',
    copyText?: string,
    clientStyle?: {
      fontHeading?: string;
      fontBody?: string;
      primaryColor?: string;
      colorBackground?: string;
      colorTexto?: string;
      logo?: string;
      logoSpec?: any;
      themeLight?: any;
      themeDark?: any;
    },
    refImages?: { name: string, base64: string, mimeType: string }[],
    language?: string,
    size?: string,
    quantity?: number,
    noText?: boolean,
    noLogo?: boolean,
    productAsset?: { name: string, base64: string, mimeType: string, spec?: any },
    productFidelity?: string,
    themeStyle?: any,
    fontStyle?: string,
    additionalStyleSpec?: string
  ): Promise<string | string[]> {
    
    // Normalizar estilo recebido
    const normalizedStyleId = (style || '').toLowerCase()
      .replace('ã', 'a').replace('ç', 'c').replace(' ', '-');
    
    // Mapeamento extra de segurança
    let mappedStyle = style;
    if (normalizedStyleId.includes('minimalista')) mappedStyle = 'minimalista';
    else if (normalizedStyleId.includes('ilustracao')) mappedStyle = 'ilustracao';
    else if (normalizedStyleId.includes('social-media')) mappedStyle = 'social-media';
    else if (normalizedStyleId.includes('photorealista') || normalizedStyleId.includes('foto')) mappedStyle = 'photorealista';
    else if (normalizedStyleId.includes('vetor')) mappedStyle = 'vetor-flat';
    else if (normalizedStyleId.includes('anuncio')) mappedStyle = 'anuncios';

    const styleInstruction = STYLE_PROMPTS[mappedStyle] || style;
    
    let langName = "Portuguese (PT-BR)";
    if (language === "en") langName = "English";
    if (language === "es") langName = "Spanish";

    const framingGuide = getAspectRatioHelper(size);

    const promptLines: string[] = [];
    promptLines.push(`# INPUT PARAMETERS FOR PROMPT REFINEMENT`);
    promptLines.push(`\n### 1. CORE VISUAL CONCEPT & THEME`);
    promptLines.push(`- Subject Matter: ${userPrompt}`);

    promptLines.push(`\n### 2. VISUAL STYLE`);
    if (styleInstruction) promptLines.push(`- Artistic Style: ${styleInstruction}`);
    if (framingGuide) promptLines.push(`- Framing & Composition: ${framingGuide}`);

    if (clientStyle) {
      promptLines.push(`\n### 3. CLIENT BRAND IDENTITY (FICHA STYLE)`);
      
      const themeColors = themeStyle || clientStyle;

      if (themeColors.primaryColor) promptLines.push(`- Primary Brand Color: ${themeColors.primaryColor}`);
      if (themeColors.colorBackground) promptLines.push(`- Background Color Vibe: ${themeColors.colorBackground}`);
      if (themeColors.colorTexto) promptLines.push(`- Text Color Vibe: ${themeColors.colorTexto}`);
      
      const fontCombo = fontStyle || `${clientStyle.fontHeading || 'Padrão'} (Heading) & ${clientStyle.fontBody || 'Padrão'} (Body)`;
      promptLines.push(`- Typography Style: ${fontCombo}`);
      
      if (noLogo) {
        promptLines.push(`- Brand Logo: NONE (CRITICAL: DO NOT PLACE OR RENDER ANY BRAND LOGO OR WATERMARK ON THE IMAGE)`);
      } else if (clientStyle.logoSpec) {
        promptLines.push(`- MAIN BRAND LOGOTYPE: EXACT JSON SPECIFICATIONS (Extracted by AI Vision - DO NOT HALLUCINATE FEATURES OUTSIDE OF THIS)`);
        promptLines.push(JSON.stringify(clientStyle.logoSpec, null, 2));
      } else if (clientStyle.logo) {
        promptLines.push(`- MAIN BRAND LOGOTYPE: [ACTIVE] (Use brand identity as reference for styling and watermark/overlay if supported)`);
      }
      
      if (additionalStyleSpec) {
        promptLines.push(`- ADDITIONAL STYLE DIRECTIVE: ${additionalStyleSpec} (CRITICAL: You MUST incorporate these specific design rules, elements and compositions seamlessly into the final image)`);
      }
    } else {
      if (noLogo) {
        promptLines.push(`\n### 3. CLIENT BRAND IDENTITY`);
        promptLines.push(`- Brand Logo: NONE (CRITICAL: DO NOT PLACE OR RENDER ANY BRAND LOGO OR WATERMARK ON THE IMAGE)`);
      }
    }

    if (noText) {
      promptLines.push(`\n### 4. TEXT OVERLAYS & LANGUAGE`);
      promptLines.push(`- Text/Copy to render physically: NONE (CRITICAL: DO NOT WRITE ANY TEXT, WORDS, ALPHABETS OR CHARACTERS ON THE IMAGE. The image must contain absolutely no text or words.)`);
    } else if (copyText && copyText.trim().length > 0) {
      promptLines.push(`\n### 4. TEXT OVERLAYS & LANGUAGE`);
      promptLines.push(`- Full Text/Copy payload provided by user: "${copyText}"`);
      if (quantity && quantity > 1) {
        promptLines.push(`- CRITICAL RULE FOR CAROUSELS: Do NOT paste this entire text payload into every single slide prompt. You MUST segment the text and assign ONLY the specific sentence/copy that belongs to each individual slide.`);
      }
      if (langName) promptLines.push(`- Text Language: ${langName} (CRITICAL: Any generated or rendered text MUST be in exactly this language: ${langName}. Do NOT use English if ${langName} is requested.)`);
    } else {
      promptLines.push(`\n### 4. TEXT OVERLAYS & LANGUAGE`);
      promptLines.push(`- Instruction: Generate an appropriate short headline/text for the image if it fits the composition.`);
      if (langName) promptLines.push(`- Text Language: ${langName} (CRITICAL: Any generated text MUST be in exactly this language: ${langName}. Do NOT use English if ${langName} is requested.)`);
    }

    if (refImages && refImages.length > 0) {
      promptLines.push(`\n### 5. MULTIMODAL REFERENCE IMAGES`);
      promptLines.push(`- Attached reference images: ${refImages.length}`);
      promptLines.push(`- Instruction: Analyze composition, visual weights, podium/staging layouts, lighting and replicate their structural format while using the core subject matter and client style colors.`);
    }

    if (productAsset) {
      promptLines.push(`\n### 6. MULTIMODAL PRODUCT ASSET`);
      
      let fidelityInstruction = `CRITICAL: EXACT MODEL MATCH REQUIRED. You are FORBIDDEN from altering the product's core design or hallucinating new features. The generated image MUST feature this EXACT product.`;
      if (productFidelity === 'flexible') {
        fidelityInstruction = `FLEXIBLE MODEL MATCH. You should describe the core visual identity of the product, but you have creative freedom to adapt its stylistic rendering, lighting, and slight physical traits so it blends perfectly into the generated scene's artistic style.`;
      } else if (productFidelity === 'reference') {
        fidelityInstruction = `CONCEPTUAL REFERENCE ONLY. Use the provided product purely as a conceptual starting point or artistic inspiration. Do not replicate the product exactly. Reinterpret its essence, shape or colors freely into the final image.`;
      }
      promptLines.push(`- Fidelity Constraint: ${fidelityInstruction}`);

      if (productAsset.spec) {
        promptLines.push(`- EXACT JSON SPECIFICATIONS (Extracted by AI Vision - DO NOT HALLUCINATE FEATURES OUTSIDE OF THIS): \n${JSON.stringify(productAsset.spec, null, 2)}`);
      }
    }

    if (quantity && quantity > 1) {
      promptLines.push(`\n### 7. FORMAT: SEQUENTIAL CAROUSEL (${quantity} SLIDES)`);
      promptLines.push(`- CRITICAL: The user's input describes a carousel of ${quantity} slides. You MUST output EXACTLY ${quantity} distinct, standalone image generation prompts.`);
      promptLines.push(`- RULE 1: Each prompt must describe a SINGLE scene/image, focusing on the specific visual story of that particular slide.`);
      promptLines.push(`- RULE 2: Do NOT ask the image generator to create multiple panels, collages, or grids. Each prompt must be for one single standalone image.`);
      promptLines.push(`- RULE 3: You MUST separate each of the ${quantity} prompts using the exact delimiter string: |||`);
      promptLines.push(`- Example format: Prompt for Slide 1 ||| Prompt for Slide 2 ||| Prompt for Slide 3`);
    }

    const basePrompt = promptLines.join('\n');

    const handleModelOutput = (output: string): string | string[] => {
      let finalOutput = output || basePrompt;
      if (quantity && quantity > 1 && finalOutput.includes('|||')) {
        let prompts = finalOutput.split('|||').map(p => p.trim()).filter(p => p.length > 0);
        if (styleInstruction && styleInstruction !== style) {
          prompts = prompts.map(p => p + `\n\nArtistic Style Requirements: ${styleInstruction}`);
        }
        return prompts;
      }
      if (styleInstruction && styleInstruction !== style) {
        finalOutput += `\n\nArtistic Style Requirements: ${styleInstruction}`;
      }
      return finalOutput;
    };

    if (modelAi === 'openai-4.5') {
      const apiKey = process.env.OPENAI_SECRET_V2;
      if (!apiKey) throw new Error("Chave API da OpenAI não configurada.");
      
      const payloadMessages: any[] = [
        { role: "system", content: DESIGN_AGENT_SYSTEM_PROMPT },
        { 
          role: "user", 
          content: [
            { type: "text", text: basePrompt }
          ]
        }
      ];

      if (refImages && refImages.length > 0) {
        payloadMessages[1].content.push({ type: "text", text: "\n--- Reference Images (Style/Composition) ---" });
        refImages.forEach(img => {
          payloadMessages[1].content.push({
            type: "image_url",
            image_url: {
              url: `data:${img.mimeType};base64,${img.base64}`
            }
          });
        });
      }

      if (productAsset) {
        payloadMessages[1].content.push({ type: "text", text: "\n--- Product Asset Image (Must be featured) ---" });
        payloadMessages[1].content.push({
          type: "image_url",
          image_url: {
            url: `data:${productAsset.mimeType};base64,${productAsset.base64}`
          }
        });
      }

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: payloadMessages,
          temperature: 0.7,
        })
      });
      const resJson = await response.json();
      if (resJson.error) {
        throw new Error(`Erro OpenAI: ${resJson.error.message}`);
      }
      
      return handleModelOutput(resJson.choices?.[0]?.message?.content || '');
    } else {
      const geminiKey = process.env.GEMINI_SECRET_API || process.env.GEMINI_IMAGES_API;
      if (!geminiKey) throw new Error("Gemini API Key missing");
      
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      
      const contents: any[] = [
        { text: DESIGN_AGENT_SYSTEM_PROMPT + "\n\n" + basePrompt }
      ];

      if (refImages && refImages.length > 0) {
        contents.push({ text: "\n--- Reference Images (Style/Composition) ---" });
        refImages.forEach(img => {
          contents.push({
            inlineData: {
              data: img.base64,
              mimeType: img.mimeType || "image/png"
            }
          });
        });
      }

      if (productAsset) {
        contents.push({ text: "\n--- Product Asset Image (Must be featured) ---" });
        contents.push({
          inlineData: {
            data: productAsset.base64,
            mimeType: productAsset.mimeType || "image/png"
          }
        });
      }
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts: contents }
      });
      
      return handleModelOutput(response.text || '');
    }
  }
}
