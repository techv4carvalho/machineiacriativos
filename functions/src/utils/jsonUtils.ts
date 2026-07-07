export function parseAIJSONResponse(rawText: string): any {
  // 1. Try direct parse
  try {
    return JSON.parse(rawText);
  } catch (e) {
    // Continue
  }

  // 2. Remove Markdown code blocks (```json ... ```)
  const codeBlockRegex = /```(?:json)?\s*([\s\S]*?)```/;
  const codeBlockMatch = rawText.match(codeBlockRegex);
  if (codeBlockMatch) {
    try {
      return JSON.parse(codeBlockMatch[1]);
    } catch (e) {
      // Continue
    }
  }

  // 3. Extract JSON object using brace matching with balance check
  const startIndex = rawText.indexOf('{');
  if (startIndex === -1) throw new Error("No JSON start found");

  let balance = 0;
  let endIndex = -1;
  let inString = false;
  let escape = false;

  for (let i = startIndex; i < rawText.length; i++) {
    const char = rawText[i];
    
    if (escape) {
      escape = false;
      continue;
    }

    if (char === '\\') {
      escape = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (!inString) {
      if (char === '{') balance++;
      else if (char === '}') {
        balance--;
        if (balance === 0) {
          endIndex = i;
          break;
        }
      }
    }
  }

  if (endIndex !== -1) {
    const jsonStr = rawText.substring(startIndex, endIndex + 1);
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
        // Fallback
    }
  }

  // 4. Fallback to greedy regex (previous behavior)
  const greedyMatch = rawText.match(/\{[\s\S]*\}/);
  if (greedyMatch) {
      try {
        return JSON.parse(greedyMatch[0]);
      } catch (e) {
        // failed
      }
  }

  throw new Error("Invalid JSON response from AI");
}
