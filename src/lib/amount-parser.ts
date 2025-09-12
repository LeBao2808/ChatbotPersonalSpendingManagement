export function parseAmount(text: string): number {
  const cleanText = text.toLowerCase().replace(/[,\s]/g, '');
  
  // Regex patterns for different formats
  const patterns = [
    { regex: /(\d+(?:\.\d+)?)\s*k(?:$|\D)/, multiplier: 1000 },           // 10k, 3.5k
    { regex: /(\d+(?:\.\d+)?)\s*tr(?:$|\D)/, multiplier: 1000000 },       // 2tr
    { regex: /(\d+(?:\.\d+)?)\s*tri[eệ]u/, multiplier: 1000000 },         // 5 triệu
    { regex: /(\d+(?:\.\d+)?)\s*x[iị]/, multiplier: 100000 },             // 1 xị
    { regex: /(\d+(?:\.\d+)?)$/, multiplier: 1 }                          // 15000
  ];
  
  for (const pattern of patterns) {
    const match = cleanText.match(pattern.regex);
    if (match) {
      const number = parseFloat(match[1]);
      return Math.round(number * pattern.multiplier);
    }
  }
  
  return 0;
}