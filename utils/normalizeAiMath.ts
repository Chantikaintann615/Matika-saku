export function normalizeAiMath(text: string): string {
  const superscriptDigits: Record<string, string> = {
    '⁰': '0',
    '¹': '1',
    '²': '2',
    '³': '3',
    '⁴': '4',
    '⁵': '5',
    '⁶': '6',
    '⁷': '7',
    '⁸': '8',
    '⁹': '9',
  };

  return text
    .replace(/\$/g, '')
    .replace(/\\times\b|×/g, ' x ')
    .replace(/\\cdot\b|·/g, ' x ')
    .replace(/\\div\b|÷/g, ' dibagi ')
    .replace(/\\pi\b|π/g, 'pi')
    .replace(/\^(\d+)/g, ' pangkat $1')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (digit) => ` pangkat ${superscriptDigits[digit]}`)
    .replace(/\b(cm|mm|m)\s+pangkat\s+2\b/gi, '$1 persegi')
    .replace(/\b(cm|mm|m)\s+pangkat\s+3\b/gi, '$1 kubik')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}
