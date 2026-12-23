import type { Express } from "express";
import { GoogleGenAI } from "@google/genai";
import crypto from "crypto";
import fs from "fs";
import path from "path";

export const ZALOPAY_RECIPIENT_PHONE = "0778901259";
export const ZALOPAY_RECIPIENT_NAME = "MẠC KHÁNH DUY";

export const ZALOPAY_PLANS = {
  pro: {
    id: "pro" as const,
    appPlan: "plus" as const,
    label: "Gói PRO",
    amountVnd: 100000,
    amountDisplay: "100.000đ",
  },
  premium: {
    id: "premium" as const,
    appPlan: "premium" as const,
    label: "Gói PREMIUM",
    amountVnd: 500000,
    amountDisplay: "500.000đ",
  },
};

const MAX_RECEIPT_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);
const PAYMENT_HISTORY_PATH = path.resolve(process.cwd(), "payment_history.json");

function normalizeViText(raw: string): string {
  return String(raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function loadPaymentHistorySafe(): any[] {
  try {
    if (fs.existsSync(PAYMENT_HISTORY_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(PAYMENT_HISTORY_PATH, "utf-8"));
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // ignore read error
  }
  return [];
}

function savePaymentHistorySafe(history: any[]): void {
  try {
    fs.writeFileSync(PAYMENT_HISTORY_PATH, JSON.stringify(history, null, 2), "utf-8");
  } catch (err) {
    console.warn("Failed to persist payment_history.json:", err);
  }
}

function parseDataUrlImage(dataUrl: string): { mimeType: string; base64Data: string; buffer: Buffer } | null {
  if (!dataUrl || typeof dataUrl !== "string") return null;
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) return null;
  const rawMime = match[1].toLowerCase();
  const mimeType = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
  if (!ALLOWED_MIMES.has(mimeType)) return null;
  const base64Data = match[2].replace(/\s+/g, "");
  const buffer = Buffer.from(base64Data, "base64");
  if (!buffer.length || buffer.length > MAX_RECEIPT_BYTES) return null;
  return { mimeType, base64Data, buffer };
}

interface VisionReceiptExtraction {
  isReceiptImage: boolean;
  isTransferSuccess: boolean;
  detectedStatusText: string;
  detectedAmountVnd: number;
  detectedRecipientName: string;
  detectedRecipientPhone: string;
  detectedTransferContent: string;
  detectedTransactionCode: string;
  detectedDateText: string;
  detectedAppName: string;
  tamperingDetected: boolean;
  isOldOrSuspicious: boolean;
  tamperingReason: string;
  summary: string;
}

const RECEIPT_JSON_SCHEMA = {
  type: "object",
  properties: {
    isReceiptImage: {
      type: "boolean",
      description: "True only if this is a real mobile banking or e-wallet (ZaloPay/bank) transfer receipt screenshot.",
    },
    isTransferSuccess: {
      type: "boolean",
      description: "True strictly if the transaction status explicitly indicates success/completed ('Thành công', 'Giao dịch thành công', 'Chuyển tiền thành công', 'Success'). False if pending, failed, preview/confirmation screen, or unclear.",
    },
    detectedStatusText: {
      type: "string",
      description: "Exact status phrase shown on the receipt.",
    },
    detectedAmountVnd: {
      type: "integer",
      description: "Exact transfer amount in VND integer (e.g. 100000 or 500000). 0 if unreadable or absent.",
    },
    detectedRecipientName: {
      type: "string",
      description: "Recipient account holder name visible on receipt.",
    },
    detectedRecipientPhone: {
      type: "string",
      description: "Recipient phone number or account number visible on receipt (digits only if present).",
    },
    detectedTransferContent: {
      type: "string",
      description: "Transfer message/note visible on receipt.",
    },
    detectedTransactionCode: {
      type: "string",
      description: "Unique transaction ID / reference code on receipt (empty string if none).",
    },
    detectedDateText: {
      type: "string",
      description: "Transaction date and time shown on receipt.",
    },
    detectedAppName: {
      type: "string",
      description: "App name such as ZaloPay, Vietcombank, MB Bank, MoMo, etc.",
    },
    tamperingDetected: {
      type: "boolean",
      description: "True if there are signs of digital editing, photoshopped numbers/names, mismatched fonts/colors/alignments, pasted overlays, screenshots of a fake receipt generator, or cut-off critical fields.",
    },
    isOldOrSuspicious: {
      type: "boolean",
      description: "True if the receipt looks suspicious, clearly recycled/cropped awkwardly, or dated far in the past (older than 7 days relative to current date).",
    },
    tamperingReason: {
      type: "string",
      description: "Short Vietnamese explanation if tamperingDetected or isOldOrSuspicious is true; otherwise empty string.",
    },
    summary: {
      type: "string",
      description: "Concise 1-sentence Vietnamese summary of what the receipt shows.",
    },
  },
  required: [
    "isReceiptImage",
    "isTransferSuccess",
    "detectedStatusText",
    "detectedAmountVnd",
    "detectedRecipientName",
    "detectedRecipientPhone",
    "detectedTransferContent",
    "detectedTransactionCode",
    "detectedDateText",
    "detectedAppName",
    "tamperingDetected",
    "isOldOrSuspicious",
    "tamperingReason",
    "summary",
  ],
};

function getVerifierClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Chưa cấu hình khóa GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function analyzeReceiptWithGemini(
  mimeType: string,
  base64Data: string,
  expectedAmountVnd: number,
  expectedPlanLabel: string,
  expectedContent: string
): Promise<VisionReceiptExtraction> {
  const ai = getVerifierClient();
  const todayStr = new Date().toISOString().slice(0, 10);

  const prompt = [
    "Bạn là chuyên gia kiểm duyệt hóa đơn thanh toán ví điện tử ZaloPay và ngân hàng tại Việt Nam.",
    `Hôm nay là ngày: ${todayStr}.`,
    `Hãy kiểm tra NGHIÊM NGẶT ảnh biên lai chuyển khoản đính kèm cho giao dịch nâng cấp ${expectedPlanLabel} của Max10 AI:`,
    `- Số tiền cần khớp chính xác: ${expectedAmountVnd.toLocaleString("vi-VN")} VNĐ (${expectedAmountVnd}).`,
    `- Người nhận hợp lệ: Số điện thoại ${ZALOPAY_RECIPIENT_PHONE} HOẶC tên chủ tài khoản "${ZALOPAY_RECIPIENT_NAME}" (không dấu: MAC KHANH DUY).`,
    `- Nội dung gợi ý: "${expectedContent}".`,
    "",
    "Hãy đọc kỹ từng vùng trên ảnh và trả về đúng JSON schema. Đánh dấu nghiêm ngặt:",
    "1. Nếu ảnh KHÔNG phải biên lai chuyển tiền thật (ảnh meme, ảnh chụp mã QR chưa chuyển, màn hình xác nhận trước khi bấm chuyển, ảnh hóa đơn vẽ giả) => isReceiptImage = false hoặc isTransferSuccess = false.",
    "2. Đọc chính xác số tiền đã chuyển dưới dạng số nguyên VNĐ (ví dụ 100.000đ => 100000, 500.000đ => 500000).",
    "3. So sánh kỹ người nhận (SĐT 0778901259 hoặc MẠC KHÁNH DUY).",
    "4. Soi kỹ dấu hiệu chỉnh sửa ảnh: phông chữ lệch, nét chữ mờ/sắc bất thường, màu nền đè dưới con số tiền hoặc tên người nhận, viền cắt dán, hoặc ngày giao dịch cũ quá 7 ngày so với hôm nay.",
  ].join("\n");

  const modelsToTry = ["gemini-helium", "gemini-4-hydrogen"];
  let lastErr: unknown;

  for (const model of modelsToTry) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: [
          {
            type: "image",
            mime_type: mimeType as "image/png" | "image/jpeg" | "image/webp",
            data: base64Data,
          },
          {
            type: "text",
            text: prompt,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RECEIPT_JSON_SCHEMA,
        },
        generation_config: {
          thinking_level: "low",
        },
        store: false,
      });

      const rawText = (interaction.output_text || "").trim();
      if (!rawText) {
        throw new Error("Mô hình AI không trả về dữ liệu phân tích hóa đơn.");
      }
      const parsed = JSON.parse(rawText) as Partial<VisionReceiptExtraction>;
      return {
        isReceiptImage: Boolean(parsed.isReceiptImage),
        isTransferSuccess: Boolean(parsed.isTransferSuccess),
        detectedStatusText: String(parsed.detectedStatusText || ""),
        detectedAmountVnd: Number(parsed.detectedAmountVnd || 0),
        detectedRecipientName: String(parsed.detectedRecipientName || ""),
        detectedRecipientPhone: String(parsed.detectedRecipientPhone || "").replace(/\D/g, ""),
        detectedTransferContent: String(parsed.detectedTransferContent || ""),
        detectedTransactionCode: String(parsed.detectedTransactionCode || "").trim(),
        detectedDateText: String(parsed.detectedDateText || ""),
        detectedAppName: String(parsed.detectedAppName || ""),
        tamperingDetected: Boolean(parsed.tamperingDetected),
        isOldOrSuspicious: Boolean(parsed.isOldOrSuspicious),
        tamperingReason: String(parsed.tamperingReason || ""),
        summary: String(parsed.summary || ""),
      };
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr || new Error("Không thể kết nối Gemini Vision AI để xác minh biên lai.");
}

export function registerZaloPayVerifierRoutes(app: Express): void {
  app.post("/api/payment/verify-zalopay-receipt", async (req, res) => {
    try {
      const { plan, receiptImage, studentName, studentId, transferContent } = req.body || {};
      const planKey = plan === "premium" ? "premium" : plan === "pro" || plan === "plus" ? "pro" : null;
      if (!planKey) {
        return res.status(400).json({
          success: false,
          verified: false,
          error: "Gói nâng cấp không hợp lệ. Chỉ hỗ trợ Gói PRO (100.000đ) hoặc Gói PREMIUM (500.000đ).",
        });
      }

      const parsedImg = parseDataUrlImage(receiptImage);
      if (!parsedImg) {
        return res.status(400).json({
          success: false,
          verified: false,
          error: "Vui lòng tải lên ảnh chụp màn hình biên lai hợp lệ (PNG, JPG hoặc WEBP, tối đa 8MB).",
        });
      }

      const planInfo = ZALOPAY_PLANS[planKey];
      const safeName = String(studentName || "HocSinh")
        .trim()
        .slice(0, 60);
      const expectedContent =
        typeof transferContent === "string" && transferContent.trim()
          ? transferContent.trim().slice(0, 120)
          : `MAX10 ${planKey.toUpperCase()} ${safeName}`;

      // 1. Check duplicate screenshot image hash (anti-reuse safeguard)
      const receiptHash = crypto.createHash("sha256").update(parsedImg.buffer).digest("hex");
      const history = loadPaymentHistorySafe();
      const duplicateByHash = history.some((tx) => tx && tx.receiptHash === receiptHash && tx.status === "success");
      if (duplicateByHash) {
        return res.json({
          success: true,
          verified: false,
          checks: {
            statusOk: false,
            amountOk: false,
            recipientOk: false,
            integrityOk: false,
          },
          reasons: [
            "Ảnh chụp màn hình biên lai này đã từng được sử dụng cho một giao dịch trước đó. Vui lòng thực hiện chuyển khoản mới và gửi ảnh biên lai mới.",
          ],
          message: "Từ chối nâng cấp: phát hiện ảnh biên lai đã được sử dụng trước đây.",
        });
      }

      // 2. Analyze strictly with Gemini Vision AI
      let extraction: VisionReceiptExtraction;
      try {
        extraction = await analyzeReceiptWithGemini(
          parsedImg.mimeType,
          parsedImg.base64Data,
          planInfo.amountVnd,
          planInfo.label,
          expectedContent
        );
      } catch (aiErr: any) {
        const msg = String(aiErr?.message || "Lỗi kết nối Gemini Vision AI.");
        return res.status(502).json({
          success: false,
          verified: false,
          error: `Không thể xác minh biên lai qua Gemini AI lúc này: ${msg}`,
        });
      }

      // 3. Server-side strict verification of all 4 conditions
      const normalizedName = normalizeViText(extraction.detectedRecipientName);
      const normalizedPhone = extraction.detectedRecipientPhone.replace(/\D/g, "");
      const phoneMatches =
        normalizedPhone.includes(ZALOPAY_RECIPIENT_PHONE) ||
        normalizedPhone.includes("778901259");
      const nameMatches =
        normalizedName.includes("MAC KHANH DUY") ||
        (normalizedName.includes("KHANH DUY") && normalizedName.includes("MAC"));

      const statusOk = extraction.isReceiptImage && extraction.isTransferSuccess;
      const amountOk =
        extraction.isReceiptImage && extraction.detectedAmountVnd === planInfo.amountVnd;
      const recipientOk = extraction.isReceiptImage && (phoneMatches || nameMatches);

      const normalizedTxCode = extraction.detectedTransactionCode.replace(/\s+/g, "").toUpperCase();
      const duplicateByTxCode =
        normalizedTxCode.length >= 6 &&
        history.some(
          (tx) =>
            tx &&
            typeof tx.aiTransactionCode === "string" &&
            tx.aiTransactionCode.replace(/\s+/g, "").toUpperCase() === normalizedTxCode &&
            tx.status === "success"
        );

      const integrityOk =
        extraction.isReceiptImage &&
        !extraction.tamperingDetected &&
        !extraction.isOldOrSuspicious &&
        !duplicateByTxCode;

      const reasons: string[] = [];
      if (!extraction.isReceiptImage) {
        reasons.push("Ảnh tải lên không phải hóa đơn / biên lai chuyển khoản thành công hợp lệ.");
      } else {
        if (!statusOk) {
          reasons.push(
            `Trạng thái giao dịch chưa phải "Thành công" (AI đọc được: ${extraction.detectedStatusText || "không rõ"}).`
          );
        }
        if (!amountOk) {
          const gotStr = extraction.detectedAmountVnd
            ? `${extraction.detectedAmountVnd.toLocaleString("vi-VN")}đ`
            : "không đọc được";
          reasons.push(
            `Số tiền chuyển không khớp: cần đúng ${planInfo.amountDisplay} cho ${planInfo.label}, nhưng hóa đơn ghi ${gotStr}.`
          );
        }
        if (!recipientOk) {
          reasons.push(
            `Thông tin người nhận không khớp (${ZALOPAY_RECIPIENT_PHONE} hoặc ${ZALOPAY_RECIPIENT_NAME}). AI đọc được: ${extraction.detectedRecipientName || "không rõ"} ${extraction.detectedRecipientPhone ? `(${extraction.detectedRecipientPhone})` : ""}.`
          );
        }
        if (duplicateByTxCode) {
          reasons.push(`Mã giao dịch "${extraction.detectedTransactionCode}" đã từng được sử dụng để nâng cấp trước đó.`);
        } else if (extraction.tamperingDetected || extraction.isOldOrSuspicious) {
          reasons.push(
            extraction.tamperingReason ||
              "Phát hiện dấu hiệu ảnh chỉnh sửa bất thường hoặc hóa đơn quá cũ không hợp lệ."
          );
        }
      }

      const verified = statusOk && amountOk && recipientOk && integrityOk;

      if (!verified) {
        return res.json({
          success: true,
          verified: false,
          checks: { statusOk, amountOk, recipientOk, integrityOk },
          extracted: {
            appName: extraction.detectedAppName,
            statusText: extraction.detectedStatusText,
            amountVnd: extraction.detectedAmountVnd,
            recipientName: extraction.detectedRecipientName,
            recipientPhone: extraction.detectedRecipientPhone,
            transactionCode: extraction.detectedTransactionCode,
            dateText: extraction.detectedDateText,
            summary: extraction.summary,
          },
          reasons,
          message: `Từ chối nâng cấp ${planInfo.label}: hóa đơn chưa đạt đủ 4 điều kiện xác thực.`,
        });
      }

      // 4. All 4 checks passed — record verified transaction, generate backup key & return success!
      const prefix = planInfo.id === "premium" ? "VIP" : "PRO";
      const d1 = 1 + (crypto.randomBytes(1)[0] % 9);
      const d2 = crypto.randomBytes(1)[0] % 10;
      const d3 = crypto.randomBytes(1)[0] % 10;
      const salt = planInfo.id === "premium" ? 7 : 3;
      const checkDigit = (d1 * 3 + d2 * 5 + d3 * 7 + salt) % 10;
      const backupKey = `MAX10-${prefix}-${d1}${d2}${d3}${checkDigit}`;

      const txRecord = {
        id: "ZP" + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString("hex").toUpperCase(),
        plan: planInfo.appPlan,
        requestedPlan: planInfo.id,
        amount: planInfo.amountVnd,
        bankName: extraction.detectedAppName || "Ví ZaloPay",
        bankId: "ZALOPAY",
        studentId: studentId ? String(studentId).slice(0, 80) : undefined,
        studentName: safeName,
        transferContent: extraction.detectedTransferContent || expectedContent,
        aiTransactionCode: normalizedTxCode || undefined,
        backupKey,
        receiptHash,
        hasReceipt: true,
        verifiedByAi: true,
        status: "success",
        verifiedAt: Date.now(),
        activatedAt: Date.now(),
        expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      };

      history.unshift(txRecord);
      if (history.length > 200) history.splice(200);
      savePaymentHistorySafe(history);

      return res.json({
        success: true,
        verified: true,
        plan: planInfo.id,
        appPlan: planInfo.appPlan,
        backupKey,
        transaction: txRecord,
        checks: { statusOk, amountOk, recipientOk, integrityOk },
        extracted: {
          appName: extraction.detectedAppName || "Ví ZaloPay",
          statusText: extraction.detectedStatusText || "Thành công",
          amountVnd: extraction.detectedAmountVnd,
          recipientName: extraction.detectedRecipientName || ZALOPAY_RECIPIENT_NAME,
          recipientPhone: extraction.detectedRecipientPhone || ZALOPAY_RECIPIENT_PHONE,
          transactionCode: extraction.detectedTransactionCode,
          dateText: extraction.detectedDateText,
          summary: extraction.summary,
        },
        message: `🎉 Xác minh ZaloPay thành công! Tài khoản "${safeName}" đã được nâng cấp lên ${planInfo.label} (${planInfo.amountDisplay}) và mở khóa toàn bộ bong bóng chat đặc quyền!`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        verified: false,
        error: err?.message || "Lỗi hệ thống khi xử lý hóa đơn thanh toán.",
      });
    }
  });

  app.get("/api/payment/history", (_req, res) => {
    const history = loadPaymentHistorySafe();
    const safeRows = history.slice(0, 100).map((tx) => ({
      id: tx.id,
      plan: tx.requestedPlan || (tx.plan === "premium" ? "premium" : "pro"),
      amountVnd: Number(tx.amount || 0),
      studentName: tx.studentName || "Học sinh",
      transactionId: tx.aiTransactionCode || tx.id,
      backupKey: tx.backupKey || undefined,
      status: tx.status === "revoked" ? "revoked" : tx.status === "success" ? "approved" : "pending",
      createdAt: Number(tx.verifiedAt || tx.activatedAt || Date.now()),
    }));
    return res.json({ success: true, history: safeRows });
  });

  app.post("/api/payment/redeem-key", (req, res) => {
    const rawKey = String(req.body?.key || "").trim().toUpperCase().replace(/\s+/g, "");
    const match = rawKey.match(/^MAX10-(PRO|VIP)-(\d{4})$/);
    if (!match) {
      return res.status(400).json({
        success: false,
        error: "Mã kích hoạt không đúng định dạng (MAX10-PRO-XXXX hoặc MAX10-VIP-XXXX).",
      });
    }
    const plan: "pro" | "premium" = match[1] === "VIP" ? "premium" : "pro";
    const digits = match[2].split("").map((c) => Number(c));
    const salt = plan === "premium" ? 7 : 3;
    const expectedCheck = (digits[0] * 3 + digits[1] * 5 + digits[2] * 7 + salt) % 10;
    const history = loadPaymentHistorySafe();
    const foundTx = history.find((tx) => typeof tx.backupKey === "string" && tx.backupKey.toUpperCase() === rawKey && tx.status !== "revoked");
    if (!foundTx && digits[3] !== expectedCheck) {
      return res.status(400).json({
        success: false,
        error: "Mã kích hoạt bản quyền không hợp lệ hoặc đã bị thu hồi.",
      });
    }
    const resolvedPlan: "pro" | "premium" = foundTx?.requestedPlan === "premium" || plan === "premium" ? "premium" : "pro";
    return res.json({
      success: true,
      plan: resolvedPlan,
      appPlan: resolvedPlan === "premium" ? "premium" : "plus",
      backupKey: rawKey,
      transactionId: foundTx?.id || `RESTORE-${rawKey}`,
      activatedAt: Number(foundTx?.activatedAt || Date.now()),
      expiresAt: Number(foundTx?.expiresAt || Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
  });
}
