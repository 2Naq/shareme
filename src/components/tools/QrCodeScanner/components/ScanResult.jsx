"use client";

import React, { useState } from "react";
import {
  Copy,
  Check,
  ExternalLink,
  Wifi,
  Mail,
  Phone,
  X,
  FileText,
  Lock,
  Unlock,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

export default function ScanResult({ result, onReset }) {
  const [copiedKey, setCopiedKey] = useState(null); // 'all', 'ssid', 'pass', 'text'
  const [showPassword, setShowPassword] = useState(false);

  // Copy to clipboard helper
  const handleCopy = (text, key) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedKey(key);
        toast.success("Đã sao chép vào clipboard!");
        setTimeout(() => setCopiedKey(null), 2000);
      })
      .catch(() => {
        toast.error("Không thể sao chép. Vui lòng thử thủ công.");
      });
  };

  // Xác định định dạng nội dung
  const getResultType = () => {
    if (!result) return "text";
    const lower = result.toLowerCase().trim();
    if (lower.startsWith("http://") || lower.startsWith("https://"))
      return "url";
    if (lower.startsWith("wifi:")) return "wifi";
    if (lower.startsWith("mailto:")) return "email";
    if (lower.startsWith("tel:")) return "phone";
    return "text";
  };

  const resultType = getResultType();

  // Parser Wi-Fi
  const parseWifi = (wifiStr) => {
    // Định dạng: WIFI:S:MySSID;T:WPA;P:MyPassword;H:false;;
    const getField = (regex) => {
      const match = wifiStr.match(regex);
      return match ? match[1] : "";
    };

    const ssid = getField(/S:([^;]+)/);
    const password = getField(/P:([^;]+)/);
    const encryption = getField(/T:([^;]+)/) || "None";
    const hidden = getField(/H:([^;]+)/) === "true";

    return { ssid, password, encryption, hidden };
  };

  // Parser Email
  const parseEmail = (emailStr) => {
    // mailto:abc@gmail.com?subject=Tieu%20de&body=Noi%20dung
    const email = emailStr.replace(/mailto:/i, "").split("?")[0];

    let subject = "";
    let body = "";

    const paramsMatch = emailStr.match(/\?(.+)/);
    if (paramsMatch) {
      const params = new URLSearchParams(paramsMatch[1]);
      subject = params.get("subject") || "";
      body = params.get("body") || "";
    }

    return { email, subject, body };
  };

  // Parser Phone
  const parsePhone = (phoneStr) => {
    return phoneStr.replace(/tel:/i, "").trim();
  };

  // Render nội dung tương ứng với kiểu kết quả
  const renderDetails = () => {
    switch (resultType) {
      case "url":
        return (
          <div className="space-y-4">
            <div className="rounded-lg border border-primary/10 bg-primary/5 p-4 text-center font-medium break-all text-primary select-all">
              <a
                href={result}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center hover:underline"
              >
                {result}
              </a>
            </div>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => handleCopy(result, "url")}
                className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-foreground shadow-xs transition-all hover:bg-muted"
              >
                {copiedKey === "url" ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Sao chép liên kết
              </button>
              <a
                href={result}
                target="_blank"
                rel="noopener noreferrer"
                className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/95"
              >
                <ExternalLink className="h-4 w-4" />
                Mở liên kết
              </a>
            </div>
          </div>
        );

      case "wifi":
        const wifi = parseWifi(result);
        return (
          <div className="space-y-4">
            <div className="divide-y overflow-hidden rounded-lg border bg-muted/10">
              <div className="grid grid-cols-3 p-3 text-sm">
                <span className="font-medium text-muted-foreground">
                  Tên mạng (SSID)
                </span>
                <span className="col-span-2 flex items-center justify-between font-semibold text-foreground">
                  <span>{wifi.ssid || "(Trống)"}</span>
                  {wifi.ssid && (
                    <button
                      onClick={() => handleCopy(wifi.ssid, "ssid")}
                      className="cursor-pointer rounded p-1 text-muted-foreground transition-all hover:bg-muted"
                      title="Copy SSID"
                    >
                      {copiedKey === "ssid" ? (
                        <Check className="h-3.5 w-3.5 text-green-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-3 p-3 text-sm">
                <span className="font-medium text-muted-foreground">
                  Mật khẩu
                </span>
                <span className="col-span-2 flex items-center justify-between font-semibold text-foreground">
                  <span className="font-mono">
                    {wifi.password
                      ? showPassword
                        ? wifi.password
                        : "••••••••"
                      : "(Không có)"}
                  </span>
                  <div className="flex gap-1.5">
                    {wifi.password && (
                      <>
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="cursor-pointer rounded p-1 text-muted-foreground transition-all hover:bg-muted"
                          title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        >
                          {showPassword ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleCopy(wifi.password, "pass")}
                          className="cursor-pointer rounded p-1 text-muted-foreground transition-all hover:bg-muted"
                          title="Copy Password"
                        >
                          {copiedKey === "pass" ? (
                            <Check className="h-3.5 w-3.5 text-green-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </span>
              </div>

              <div className="grid grid-cols-3 p-3 text-sm">
                <span className="font-medium text-muted-foreground">
                  Bảo mật
                </span>
                <span className="col-span-2 font-medium text-foreground uppercase">
                  {wifi.encryption}
                </span>
              </div>

              <div className="grid grid-cols-3 p-3 text-sm">
                <span className="font-medium text-muted-foreground">
                  Mạng ẩn
                </span>
                <span className="col-span-2 flex items-center gap-1.5 font-medium text-foreground">
                  {wifi.hidden ? (
                    <>
                      <Lock className="h-4 w-4 text-amber-500" /> Có (Ẩn)
                    </>
                  ) : (
                    <>
                      <Unlock className="h-4 w-4 text-green-500" /> Không
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => handleCopy(result, "all")}
                className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-foreground shadow-xs transition-all hover:bg-muted"
              >
                {copiedKey === "all" ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Sao chép chuỗi Wi-Fi gốc
              </button>
            </div>
          </div>
        );

      case "email":
        const emailData = parseEmail(result);
        return (
          <div className="space-y-4">
            <div className="divide-y overflow-hidden rounded-lg border bg-muted/10">
              <div className="grid grid-cols-3 p-3 text-sm">
                <span className="font-medium text-muted-foreground">
                  Gửi đến
                </span>
                <span className="col-span-2 truncate font-semibold text-foreground select-all">
                  {emailData.email}
                </span>
              </div>
              {emailData.subject && (
                <div className="grid grid-cols-3 p-3 text-sm">
                  <span className="font-medium text-muted-foreground">
                    Tiêu đề
                  </span>
                  <span className="col-span-2 font-medium text-foreground">
                    {emailData.subject}
                  </span>
                </div>
              )}
              {emailData.body && (
                <div className="grid grid-cols-3 p-3 text-sm">
                  <span className="font-medium text-muted-foreground">
                    Nội dung
                  </span>
                  <span className="col-span-2 text-xs whitespace-pre-wrap text-foreground">
                    {emailData.body}
                  </span>
                </div>
              )}
            </div>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => handleCopy(emailData.email, "email")}
                className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-foreground shadow-xs transition-all hover:bg-muted"
              >
                {copiedKey === "email" ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Copy Địa chỉ Email
              </button>
              <a
                href={result}
                className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/95"
              >
                <Mail className="h-4 w-4" />
                Soạn Email ngay
              </a>
            </div>
          </div>
        );

      case "phone":
        const phoneNum = parsePhone(result);
        return (
          <div className="space-y-4 text-center">
            <div className="rounded-lg border bg-muted/20 p-4 font-mono text-xl font-bold tracking-wider text-foreground select-all">
              {phoneNum}
            </div>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => handleCopy(phoneNum, "phone")}
                className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-foreground shadow-xs transition-all hover:bg-muted"
              >
                {copiedKey === "phone" ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Sao chép số
              </button>
              <a
                href={`tel:${phoneNum}`}
                className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/95"
              >
                <Phone className="h-4 w-4" />
                Gọi điện
              </a>
            </div>
          </div>
        );

      case "text":
      default:
        return (
          <div className="space-y-4">
            <div className="relative">
              <textarea
                readOnly
                value={result}
                className="min-h-35 w-full resize-none rounded-lg border bg-muted/40 p-3 font-mono text-sm text-foreground focus:ring-1 focus:ring-primary/30 focus:outline-none"
              />
              <button
                onClick={() => handleCopy(result, "text")}
                className="absolute right-3 bottom-3 flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-semibold text-foreground shadow-xs transition-all hover:bg-muted"
              >
                {copiedKey === "text" ? (
                  <Check className="h-3.5 w-3.5 text-green-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Sao chép
              </button>
            </div>
          </div>
        );
    }
  };

  // Trả về Header Icon
  const getHeaderIcon = () => {
    const size = "w-5 h-5";
    switch (resultType) {
      case "url":
        return <ExternalLink className={`${size} text-blue-500`} />;
      case "wifi":
        return <Wifi className={`${size} text-green-500`} />;
      case "email":
        return <Mail className={`${size} text-cyan-500`} />;
      case "phone":
        return <Phone className={`${size} text-indigo-500`} />;
      case "text":
      default:
        return <FileText className={`${size} text-muted-foreground`} />;
    }
  };

  // Trả về nhãn kiểu kết quả
  const getResultLabel = () => {
    switch (resultType) {
      case "url":
        return "Liên kết (URL)";
      case "wifi":
        return "Cấu hình Wi-Fi";
      case "email":
        return "Thư điện tử (Email)";
      case "phone":
        return "Số điện thoại";
      case "text":
      default:
        return "Văn bản thuần túy (Text)";
    }
  };

  return (
    <div className="space-y-4">
      {/* Badge định dạng */}
      <div className="flex items-center gap-2">
        {getHeaderIcon()}
        <span className="text-sm text-muted-foreground">
          Định dạng:{" "}
          <span className="font-semibold text-primary">{getResultLabel()}</span>
        </span>
      </div>

      {/* Nội dung kết quả */}
      {renderDetails()}

      {/* Nút đóng */}
      <div className="flex justify-end pt-2">
        <button
          onClick={onReset}
          className="flex cursor-pointer items-center gap-2 rounded-lg border
            px-4 py-2 text-sm font-semibold text-foreground shadow-xs
            transition-all hover:bg-muted"
        >
          <X className="h-4 w-4" />
          Đóng & tiếp tục
        </button>
      </div>
    </div>
  );
}
