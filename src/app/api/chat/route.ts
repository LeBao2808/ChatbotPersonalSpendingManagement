import { NextRequest, NextResponse } from "next/server";
import { mcpTools, executeTool } from "@/lib/mcp-server";
import { generateResponse } from "@/lib/gemini";
import { parseAmount } from "@/lib/amount-parser";

export async function POST(req: NextRequest) {
  const { message } = await req.json();

  let toolResponse = "";
  let useGemini = true;

  if (
    message.includes("tôi là") ||
    message.includes("tên tôi") ||
    message.includes("đăng ký") ||
    message.includes("đăng nhập")
  ) {
    const nameMatch = message.match(
      /(?:tôi là|tên tôi là|tên tôi|\b)\s*([A-Za-zÀ-ỹ\s]+)/
    );
    const name = nameMatch ? nameMatch[1].trim() : "";

    if (name && name.length > 1) {
      toolResponse = await executeTool("register_user", { name });
    } else {
      toolResponse =
        'Vui lòng cho biết tên của bạn. Ví dụ: "Tôi là Nguyễn Văn A"';
      useGemini = false;
    }
  } else if (
    message.includes("người dùng hiện tại") ||
    message.includes("tôi là ai")
  ) {
    toolResponse = await executeTool("get_current_user", {});
  } else if (
    message.includes("nạp") ||
    message.includes("thêm tiền") ||
    message.includes("có tiền") ||
    message.includes("lương") ||
    message.includes("thu nhập") ||
    /tôi có|mẹ.*cho|bố.*cho|được.*tiền/i.test(message)
  ) {
    const amount = parseAmount(message);

    if (amount > 0) {
      toolResponse = await executeTool("add_income", { amount });
    } else {
      toolResponse =
        'Vui lòng nhập số tiền hợp lệ. Ví dụ: "Nạp 10k" hoặc "Nạp 2tr"';
      useGemini = false;
    }
  } else if (message.includes("số dư") || message.includes("còn bao nhiêu")) {
    toolResponse = await executeTool("get_balance", {});
  } else if (
    message.includes("thêm") || 
    message.includes("chi tiêu") ||
    message.includes("chi") ||
    /ăn|uống|mua|mua sắm|đi|xe|đồ ăn/i.test(message)
  ) {
    const amount = parseAmount(message);

    let category = "khác";
    if (message.includes("ăn") || message.includes("đồ ăn") || message.includes("uống") || message.includes("quán"))
      category = "ăn uống";
    else if (message.includes("xe") || message.includes("đi") || message.includes("grab") || message.includes("taxi"))
      category = "di chuyển";
    else if (message.includes("mua") || message.includes("shopping")) category = "mua sắm";
    else if (message.includes("giải trí") || message.includes("xem phim") || message.includes("game")) category = "giải trí";

    const description = message
      .replace(/\d+(?:\.\d+)?[ktrịệuxị]*\s*/gi, "")
      .replace(/^(tôi|mình)\s+/i, "")
      .replace(/^(thêm\s+chi\s+tiêu|chi\s+tiêu|chi)\s+/i, "")
      .trim();

    if (amount > 0) {
      toolResponse = await executeTool("add_expense", {
        amount,
        category,
        description,
      });
    } else {
      toolResponse =
        'Vui lòng nhập số tiền hợp lệ. Ví dụ: "Chi tiêu ăn trưa 50k" hoặc "Chi 1xị"';
      useGemini = false;
    }
  } else if (
    message.includes("danh sách") ||
    message.includes("xem chi tiêu")
  ) {
    toolResponse = await executeTool("get_expenses", {});
  } else if (message.includes("tổng kết") || message.includes("báo cáo")) {
    toolResponse = await executeTool("get_summary", {});
  } else {
    useGemini = true;
  }

  // Generate natural response with Gemini AI
  let finalResponse = toolResponse;
  if (useGemini && process.env.GEMINI_API_KEY) {
    try {
      finalResponse = await generateResponse(message, toolResponse);
    } catch (error) {
      console.error("Gemini error:", error);
      // Fallback to original response
    }
  }

  return NextResponse.json({ response: finalResponse });
}
