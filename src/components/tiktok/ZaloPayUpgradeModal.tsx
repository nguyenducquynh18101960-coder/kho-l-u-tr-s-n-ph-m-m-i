import React, { useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Loader2,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
  XCircle,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { celebrationEngine } from '../../utils/confettiFireworks';
import { soundEffects } from '../../utils/soundEffects';
import {
  QR_UPDATED_EVENT,
  compressImageToThumbnail,
  getActiveQrSrc,
  isTxIdAlreadyUsed,
  saveReceiptLog,
  saveVipLicense,
  validateAndRedeemBackupKey,
} from '../../utils/vipLicenseStore';

export type ZaloPayPlanChoice = 'pro' | 'premium';

interface ZaloPayUpgradeModalProps {
  isOpen: boolean;
  initialPlan?: ZaloPayPlanChoice;
  studentName: string;
  studentId?: string;
  currentPlan?: 'free' | 'plus' | 'premium';
  onClose: () => void;
  onUpgradeSuccess: (appPlan: 'plus' | 'premium', planChoice: ZaloPayPlanChoice) => void;
  onNotify: (msg: string) => void;
}

interface VerificationChecks {
  statusOk: boolean;
  amountOk: boolean;
  recipientOk: boolean;
  integrityOk: boolean;
}

const PLAN_CONFIG: Record<
  ZaloPayPlanChoice,
  {
    title: string;
    shortBadge: string;
    amountVnd: number;
    amountText: string;
    period: string;
    benefits: string[];
    accentGrad: string;
    ringClass: string;
  }
> = {
  pro: {
    title: 'Gói PRO',
    shortBadge: 'PRO',
    amountVnd: 100000,
    amountText: '100.000đ',
    period: '30 ngày',
    benefits: [
      'Mở khóa 3 mẫu bong bóng độc quyền PRO (Kính mờ, Tinh vân, Cực quang)',
      'Tốc độ giải bài Gia sư AI & vẽ sơ đồ SVG ưu tiên',
      'Khung Avatar Neon nổi bật + huy hiệu PRO',
      'Tặng thêm lượt hỗ trợ học tập mỗi ngày',
    ],
    accentGrad: 'from-sky-600 to-blue-600',
    ringClass: 'border-sky-500 bg-sky-50/70',
  },
  premium: {
    title: 'Gói PREMIUM',
    shortBadge: 'PREMIUM',
    amountVnd: 500000,
    amountText: '500.000đ',
    period: '30 ngày · Trọn bộ',
    benefits: [
      'Bao gồm toàn bộ quyền lợi PRO + mở khóa cả 5 bong bóng PRO & PREMIUM',
      'Độc quyền Vương Miện Hoàng Gia VIP & Kim Cương Premium',
      'Ưu tiên cao nhất khi giải đề thi vào 10 & chấm bài chi tiết',
      'Khung Avatar Hoàng Kim VIP & danh hiệu thành viên đặc biệt',
    ],
    accentGrad: 'from-amber-500 via-orange-500 to-rose-500',
    ringClass: 'border-amber-500 bg-amber-50/70',
  },
};

export const ZaloPayUpgradeModal: React.FC<ZaloPayUpgradeModalProps> = ({
  isOpen,
  initialPlan = 'pro',
  studentName,
  studentId,
  currentPlan = 'free',
  onClose,
  onUpgradeSuccess,
  onNotify,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<ZaloPayPlanChoice>(initialPlan);
  const [receiptDataUrl, setReceiptDataUrl] = useState<string>('');
  const [receiptName, setReceiptName] = useState<string>('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [qrSrc, setQrSrc] = useState<string>(() => getActiveQrSrc());
  const [issuedBackupKey, setIssuedBackupKey] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [restoreKeyInput, setRestoreKeyInput] = useState('');
  const [restoringKey, setRestoringKey] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [verifyResult, setVerifyResult] = useState<{
    verified: boolean;
    checks: VerificationChecks;
    reasons: string[];
    message: string;
    extracted?: {
      statusText?: string;
      amountVnd?: number;
      recipientName?: string;
      recipientPhone?: string;
      transactionCode?: string;
      dateText?: string;
      summary?: string;
    };
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const syncQr = () => setQrSrc(getActiveQrSrc());
    window.addEventListener(QR_UPDATED_EVENT, syncQr);
    return () => window.removeEventListener(QR_UPDATED_EVENT, syncQr);
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      setSelectedPlan(initialPlan);
      setVerifyError('');
      setVerifyResult(null);
      setIssuedBackupKey('');
      setRestoreMsg(null);
      setQrSrc(getActiveQrSrc());
    }
  }, [isOpen, initialPlan]);

  if (!isOpen) return null;

  const plan = PLAN_CONFIG[selectedPlan];
  const cleanUserName = (studentName || 'HocSinh').trim();
  const transferContent = `MAX10 ${plan.shortBadge} ${cleanUserName}`;

  const handleCopy = async (text: string, type: 'phone' | 'content') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'phone') {
        setCopiedPhone(true);
        window.setTimeout(() => setCopiedPhone(false), 1800);
        onNotify('Đã sao chép SĐT ZaloPay: 0778901259');
      } else {
        setCopiedContent(true);
        window.setTimeout(() => setCopiedContent(false), 1800);
        onNotify(`Đã sao chép nội dung: ${text}`);
      }
    } catch {
      onNotify('Không thể tự động sao chép, vui lòng bôi đen để copy.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      setVerifyError('Vui lòng chọn file ảnh PNG, JPG hoặc WEBP.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setVerifyError('Ảnh biên lai quá lớn (tối đa 8MB).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptDataUrl(reader.result);
        setReceiptName(file.name);
        setVerifyError('');
        setVerifyResult(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVerifySubmit = async () => {
    if (!receiptDataUrl) {
      setVerifyError('Vui lòng tải lên ảnh biên lai chuyển khoản thành công trước khi xác nhận.');
      return;
    }
    setVerifying(true);
    setVerifyError('');
    setVerifyResult(null);

    try {
      const res = await fetch('/api/payment/verify-zalopay-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: selectedPlan,
          receiptImage: receiptDataUrl,
          studentName: cleanUserName,
          studentId,
          transferContent,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        setVerifyError(data.error || 'Không thể xác minh hóa đơn lúc này. Vui lòng thử lại.');
        return;
      }

      setVerifyResult({
        verified: Boolean(data.verified),
        checks: data.checks || {
          statusOk: false,
          amountOk: false,
          recipientOk: false,
          integrityOk: false,
        },
        reasons: Array.isArray(data.reasons) ? data.reasons : [],
        message: String(data.message || ''),
        extracted: data.extracted,
      });

      if (data.verified) {
        const txId = String(data.extracted?.transactionCode || data.transaction?.id || `ZP-${Date.now()}`);
        if (isTxIdAlreadyUsed(txId)) {
          setVerifyResult({
            verified: false,
            checks: { statusOk: true, amountOk: true, recipientOk: true, integrityOk: false },
            reasons: [`Mã giao dịch "${txId}" đã từng được lưu trên trình duyệt này. Vui lòng không dùng lại ảnh biên lai cũ.`],
            message: 'Từ chối nâng cấp: mã giao dịch đã được sử dụng trước đó.',
            extracted: data.extracted,
          });
          return;
        }
        const savedLicense = saveVipLicense({
          plan: selectedPlan,
          transactionId: txId,
          backupKey: data.backupKey,
          studentName: cleanUserName,
          activatedAt: data.transaction?.activatedAt,
          expiresAt: data.transaction?.expiresAt,
        });
        setIssuedBackupKey(savedLicense.backupKey);

        compressImageToThumbnail(receiptDataUrl).then((thumb) => {
          saveReceiptLog({
            id: savedLicense.transactionId,
            studentName: cleanUserName,
            plan: selectedPlan,
            amountVnd: plan.amountVnd,
            transactionId: txId,
            backupKey: savedLicense.backupKey,
            receiptThumb: thumb || undefined,
            status: 'approved',
            createdAt: Date.now(),
            source: 'ai_verified',
          });
        });

        try {
          soundEffects.playMissionComplete();
          celebrationEngine.launchConfetti(90);
        } catch {}
        onNotify(data.message || `Đã nâng cấp thành công ${plan.title}! Hãy lưu lại mã kích hoạt ${savedLicense.backupKey}.`);
        onUpgradeSuccess(selectedPlan === 'premium' ? 'premium' : 'plus', selectedPlan);
      } else {
        onNotify(data.message || 'Biên lai chưa hợp lệ, vui lòng kiểm tra lại lý do từ chối.');
      }
    } catch {
      setVerifyError('Lỗi kết nối tới máy chủ xác minh Gemini AI. Vui lòng thử lại.');
    } finally {
      setVerifying(false);
    }
  };

  const handleRestoreKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = restoreKeyInput.trim();
    if (!raw) return;
    setRestoringKey(true);
    setRestoreMsg(null);
    try {
      const res = await fetch('/api/payment/redeem-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: raw }),
      });
      const serverData = await res.json().catch(() => null);
      if (res.ok && serverData?.success) {
        const saved = saveVipLicense({
          plan: serverData.plan,
          transactionId: serverData.transactionId || `RESTORE-${serverData.backupKey}`,
          backupKey: serverData.backupKey,
          studentName: cleanUserName,
          activatedAt: serverData.activatedAt,
          expiresAt: serverData.expiresAt,
        });
        setIssuedBackupKey(saved.backupKey);
        setRestoreKeyInput('');
        setRestoreMsg({
          ok: true,
          text: `Đã khôi phục thành công gói ${saved.plan === 'premium' ? 'PREMIUM' : 'PRO'}!`,
        });
        onNotify(`Đã khôi phục gói ${saved.plan === 'premium' ? 'PREMIUM' : 'PRO'}!`);
        onUpgradeSuccess(saved.appPlan, saved.plan);
        return;
      }
    } catch {
      // fall through to local registry/checksum check
    } finally {
      setRestoringKey(false);
    }

    const localRes = validateAndRedeemBackupKey(raw, cleanUserName);
    if (localRes.ok && localRes.license) {
      setIssuedBackupKey(localRes.license.backupKey);
      setRestoreKeyInput('');
      setRestoreMsg({
        ok: true,
        text: `Đã khôi phục thành công gói ${localRes.license.plan === 'premium' ? 'PREMIUM' : 'PRO'}!`,
      });
      onNotify(`Đã khôi phục gói ${localRes.license.plan === 'premium' ? 'PREMIUM' : 'PRO'}!`);
      onUpgradeSuccess(localRes.license.appPlan, localRes.license.plan);
    } else {
      setRestoreMsg({
        ok: false,
        text: localRes.error || 'Mã kích hoạt không hợp lệ.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[10080] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden"
      >
        {/* Top Light Header */}
        <header className="shrink-0 px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-white">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500 shrink-0" />
              <span className="truncate">Nâng cấp PRO &amp; PREMIUM qua ZaloPay</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Thanh toán bằng tiền thật (VNĐ) · AI tự động xác minh biên lai chuyển khoản
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            aria-label="Đóng cửa sổ thanh toán"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50/60">
          {/* Plan Switcher Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['pro', 'premium'] as ZaloPayPlanChoice[]).map((key) => {
              const p = PLAN_CONFIG[key];
              const active = selectedPlan === key;
              const isOwned =
                (key === 'pro' && (currentPlan === 'plus' || currentPlan === 'premium')) ||
                (key === 'premium' && currentPlan === 'premium');
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedPlan(key);
                    setVerifyResult(null);
                    setVerifyError('');
                  }}
                  className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                    active
                      ? p.ringClass + ' shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-base font-extrabold text-slate-900">
                          {p.title}
                        </span>
                        {isOwned && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            Đang sở hữu
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{p.period}</div>
                    </div>
                    <div
                      className={`font-mono text-lg font-extrabold tabular-nums ${
                        key === 'premium' ? 'text-amber-600' : 'text-sky-600'
                      }`}
                    >
                      {p.amountText}
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1.5">
                    {p.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-xs text-slate-700">
                        <Check
                          className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                            key === 'premium' ? 'text-amber-600' : 'text-sky-600'
                          }`}
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          {/* QR Code & Fixed Recipient Info */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 items-center">
            {/* Uploaded Official ZaloPay QR */}
            <div className="flex flex-col items-center space-y-2">
              <div className="w-full max-w-[230px] rounded-2xl border-2 border-blue-600/20 bg-white p-2 shadow-sm overflow-hidden">
                <img
                  src={qrSrc}
                  alt="Mã QR ZaloPay Mạc Khánh Duy"
                  className="w-full h-auto rounded-xl object-contain"
                />
              </div>
              <div className="text-center">
                <div className="text-[11px] font-semibold text-slate-500">Số tiền cần chuyển</div>
                <div
                  className={`font-mono text-lg font-extrabold tabular-nums ${
                    selectedPlan === 'premium' ? 'text-amber-600' : 'text-blue-600'
                  }`}
                >
                  {plan.amountVnd.toLocaleString('vi-VN')} VNĐ
                </div>
              </div>
            </div>

            {/* Fixed Recipient Details */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <ShieldCheck className="w-4.5 h-4.5 text-blue-600" />
                <span>Thông tin nhận tiền cố định (Ví ZaloPay)</span>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500">Ví điện tử</div>
                    <div className="font-bold text-slate-900">Ví ZaloPay</div>
                  </div>
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg">
                    Chính chủ
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500">Số điện thoại nhận tiền</div>
                    <div className="font-mono text-base font-extrabold text-slate-900 tracking-wide">
                      0778901259
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('0778901259', 'phone')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
                  >
                    {copiedPhone ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPhone ? 'Đã chép' : 'Sao chép SĐT'}</span>
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-500">Tên chủ tài khoản</div>
                  <div className="font-extrabold text-slate-900 tracking-wide">MẠC KHÁNH DUY</div>
                </div>

                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-emerald-800">
                      Nội dung chuyển khoản (tự động)
                    </div>
                    <div className="font-mono text-xs sm:text-sm font-bold text-emerald-950 truncate">
                      {transferContent}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(transferContent, 'content')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold cursor-pointer shrink-0 transition-colors"
                  >
                    {copiedContent ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedContent ? 'Đã chép' : 'Chép'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Receipt Upload & Gemini Vision AI Verification */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="font-display text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-600" />
                <span>Tải lên ảnh biên lai chuyển khoản thành công</span>
              </h3>
              <p className="text-xs text-slate-500">
                Hệ thống AI sẽ kiểm tra nghiêm ngặt 4 điều kiện: Trạng thái Thành công · Đúng số tiền ({plan.amountText}) · Đúng người nhận (0778901259 / MẠC KHÁNH DUY) · Ảnh gốc không chỉnh sửa / không trùng lặp.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />

            {!receiptDataUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-7 px-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/40 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-sm font-bold text-slate-800">
                  Bấm để chọn ảnh chụp màn hình biên lai ZaloPay
                </div>
                <div className="text-[11px] text-slate-500">
                  Hỗ trợ PNG, JPG, WEBP (tối đa 8MB)
                </div>
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-4 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <img
                  src={receiptDataUrl}
                  alt="Ảnh biên lai chuyển khoản đã tải lên"
                  className="w-28 h-36 object-cover rounded-xl border border-slate-300 bg-white shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
                  <div className="text-sm font-bold text-slate-900 truncate">{receiptName}</div>
                  <div className="text-xs text-slate-600">
                    Ảnh biên lai đã sẵn sàng để AI quét kiểm tra 4 điều kiện xác thực.
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      Chọn ảnh khác
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReceiptDataUrl('');
                        setReceiptName('');
                        setVerifyResult(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-600 cursor-pointer"
                    >
                      Xóa ảnh
                    </button>
                  </div>
                </div>
              </div>
            )}

            {verifyError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{verifyError}</span>
              </div>
            )}

            {/* 4-Condition Verification Checklist */}
            {verifyResult && (
              <div
                className={`p-4 rounded-2xl border space-y-3 ${
                  verifyResult.verified
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <div
                  className={`text-sm font-extrabold flex items-center gap-2 ${
                    verifyResult.verified ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {verifyResult.verified ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <span>{verifyResult.message}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { ok: verifyResult.checks.statusOk, label: 'Trạng thái giao dịch: Thành công' },
                    { ok: verifyResult.checks.amountOk, label: `Khớp số tiền: ${plan.amountText}` },
                    { ok: verifyResult.checks.recipientOk, label: 'Khớp người nhận: 0778901259 / MẠC KHÁNH DUY' },
                    { ok: verifyResult.checks.integrityOk, label: 'Ảnh gốc hợp lệ, không trùng lặp' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl bg-white border ${
                        item.ok ? 'border-emerald-200 text-emerald-800' : 'border-rose-200 text-rose-700'
                      }`}
                    >
                      {item.ok ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                      <span className="font-semibold">{item.label}</span>
                    </div>
                  ))}
                </div>

                {verifyResult.reasons.length > 0 && (
                  <ul className="space-y-1 text-xs text-rose-700 list-disc pl-5">
                    {verifyResult.reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={verifying || !receiptDataUrl}
              onClick={handleVerifySubmit}
              className={`w-full min-h-[48px] px-6 py-3 rounded-2xl text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 transition-all ${
                verifying || !receiptDataUrl
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : `bg-gradient-to-r ${plan.accentGrad} shadow-md hover:brightness-105 active:scale-[0.99] cursor-pointer`
              }`}
            >
              {verifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Gemini AI đang xác minh hóa đơn...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4.5 h-4.5" />
                  <span>Xác nhận đã chuyển khoản ({plan.amountText})</span>
                </>
              )}
            </button>

            {/* Personal Backup License Key Issued After Upgrade */}
            {issuedBackupKey && (
              <div className="rounded-2xl p-4 bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-300 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
                  <KeyRound className="w-4.5 h-4.5 text-emerald-600" />
                  <span>Mã kích hoạt bản quyền cá nhân của bạn</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white border border-emerald-200">
                  <span className="font-mono text-lg font-black tracking-wider text-slate-900">
                    {issuedBackupKey}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(issuedBackupKey);
                        setCopiedKey(true);
                        window.setTimeout(() => setCopiedKey(false), 1800);
                        onNotify(`Đã sao chép mã kích hoạt: ${issuedBackupKey}`);
                      } catch {}
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey ? 'Đã sao chép' : 'Sao chép mã'}</span>
                  </button>
                </div>
                <p className="text-[11px] font-medium text-emerald-800">
                  Hãy lưu lại mã này! Nếu lỡ xóa lịch sử trình duyệt hoặc đổi điện thoại/máy tính khác, bạn chỉ cần nhập lại mã này để khôi phục gói ngay lập tức.
                </p>
              </div>
            )}
          </div>

          {/* Restore License Key Box */}
          <form
            onSubmit={handleRestoreKey}
            className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
              <KeyRound className="w-4 h-4 text-sky-600" />
              <span>Đã mua trước đó? Nhập mã kích hoạt bản quyền</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={restoreKeyInput}
                onChange={(e) => setRestoreKeyInput(e.target.value)}
                placeholder="VD: MAX10-PRO-8892 hoặc MAX10-VIP-9941"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono font-bold uppercase text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                disabled={restoringKey || !restoreKeyInput.trim()}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0"
              >
                {restoringKey ? 'Đang kiểm tra...' : 'Khôi phục gói'}
              </button>
            </div>
            {restoreMsg && (
              <p className={`text-xs font-semibold ${restoreMsg.ok ? 'text-emerald-700' : 'text-rose-600'}`}>
                {restoreMsg.text}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
