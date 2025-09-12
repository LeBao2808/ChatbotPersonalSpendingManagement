export async function generateResponse(
  userMessage: string,
  toolResult: string
): Promise<string> {
  try {
    const prompt = `Bạn là trợ lý quản lý chi tiêu thông minh. Hãy trả lời một cách tự nhiên, thân thiện và hữu ích.

Tin nhắn của người dùng: "${userMessage}"
Kết quả từ hệ thống: "${toolResult}"

Hãy viết lại kết quả này một cách tự nhiên, thêm lời khuyên hữu ích nếu cần. Giữ nguyên số liệu quan trọng. Trả lời bằng tiếng Việt, ngắn gọn nhưng thân thiện.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": process.env.GEMINI_API_KEY!,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error("Gemini API error:", error);
    return toolResult; // Fallback to original result
  }
}
