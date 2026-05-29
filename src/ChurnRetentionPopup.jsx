import { useState, useEffect } from "react";

const CHURN_USER_ID = "2b93e2e4-2799-417d-8a34-fff3c3ed63a3";

export function ChurnRetentionPopup({ userId, onClose }) {
  const [visible, setVisible] = useState(false);
  const [animOut, setAnimOut] = useState(false);

  const isChurnUser = userId === CHURN_USER_ID;

  useEffect(() => {
    if (!isChurnUser) return;
    const t = setTimeout(() => setVisible(true), 600);
    return () => clearTimeout(t);
  }, [isChurnUser]);

  if (!isChurnUser || !visible) return null;

  function handleClose() {
    setAnimOut(true);
    setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, 300);
  }

  return (
    <>
      <style>{`
        @keyframes churn-fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes churn-fadeOut {
          from { opacity: 1; }
          to   { opacity: 0; }
        }
        @keyframes churn-slideUp {
          from { opacity: 0; transform: translateY(32px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0px) scale(1); }
        }
        @keyframes churn-slideOut {
          from { opacity: 1; transform: translateY(0px) scale(1); }
          to   { opacity: 0; transform: translateY(24px) scale(0.96); }
        }
        @keyframes churn-shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes churn-pulse-glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.45); }
          50%       { box-shadow: 0 0 0 10px rgba(239,68,68,0); }
        }
        @keyframes churn-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-6px); }
        }
        @keyframes churn-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .churn-overlay {
          animation: ${animOut ? "churn-fadeOut 0.3s ease forwards" : "churn-fadeIn 0.3s ease forwards"};
        }
        .churn-card {
          animation: ${animOut ? "churn-slideOut 0.3s ease forwards" : "churn-slideUp 0.45s cubic-bezier(0.16,1,0.3,1) forwards"};
        }
        .churn-shimmer-btn {
          background: linear-gradient(90deg, #dc2626 0%, #ef4444 40%, #fca5a5 50%, #ef4444 60%, #dc2626 100%);
          background-size: 200% auto;
          animation: churn-shimmer 2.5s linear infinite;
        }
        .churn-float { animation: churn-float 3s ease-in-out infinite; }
        .churn-pulse { animation: churn-pulse-glow 2s ease-in-out infinite; }
        .churn-spin  { animation: churn-spin 20s linear infinite; }
      `}</style>

      {/* ── Overlay backdrop — z-index สูงสุด ครอบทุกอย่าง ── */}
      <div
        className="churn-overlay"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 99999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
          isolation: "isolate",
          overflowY: "auto",
        }}
        onClick={handleClose}
      >
        {/* ── Card — stopPropagation ป้องกัน overlay click ── */}
        <div
          className="churn-card"
          style={{
            position: "relative",
            zIndex: 100000,
            background: "white",
            borderRadius: "24px",
            boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
            width: "100%",
            maxWidth: "440px",
            maxHeight: "calc(100vh - 32px)",
            overflowY: "auto",
            overflowX: "hidden",
            flexShrink: 0,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* ── Header gradient ── */}
          <div
            style={{
              position: "relative",
              padding: "32px 24px 24px",
              background: "linear-gradient(135deg, #7f1d1d 0%, #dc2626 55%, #f97316 100%)",
              color: "white",
              overflow: "hidden",
            }}
          >
            {/* decorative circles — pointer-events: none ไม่รบกวนปุ่ม */}
            <div
              className="churn-spin"
              style={{
                position: "absolute",
                top: -32, right: -32,
                width: 144, height: 144,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.15)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 16, right: 56,
                width: 64, height: 64,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.08)",
                pointerEvents: "none",
              }}
            />

            {/* ── Close button — z-index สูงกว่า decoration ── */}
            <button
              onClick={handleClose}
              style={{
                position: "absolute",
                top: 16, right: 16,
                zIndex: 10,
                width: 34, height: 34,
                borderRadius: "50%",
                border: "none",
                background: "rgba(255,255,255,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "rgba(255,255,255,0.9)",
                transition: "background 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.3)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.18)"}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>

            {/* Gift icon */}
            <div
              className="churn-float"
              style={{
                width: 60, height: 60,
                background: "rgba(255,255,255,0.2)",
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
                border: "1.5px solid rgba(255,255,255,0.3)",
                fontSize: 28,
              }}
            >
              🎁
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 12px",
                borderRadius: 99,
                background: "rgba(255,255,255,0.18)",
                fontSize: 11,
                fontWeight: 800,
                marginBottom: 8,
                letterSpacing: "0.03em",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#fde047", display: "inline-block" }} />
              สิทธิพิเศษเฉพาะสมาชิก VIP
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 900, margin: "0 0 4px", lineHeight: 1.2 }}>
              🎉 ยินดีด้วย!
            </h2>
            <p style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.82)", margin: 0, lineHeight: 1.5 }}>
              คุณได้รับสิทธิพิเศษสุดพิเศษ<br />จากทีมงาน LottoPhy
            </p>
          </div>

          {/* ── Benefits list ── */}
          <div style={{ padding: "20px 24px 8px" }}>
            {[
              {
                icon: "🤖",
                title: "AI Dream to Number",
                desc: "ใช้ได้เพิ่มเป็น 10 ครั้งต่อเดือน",
                tag: "10x / เดือน",
                tagColor: "#7c3aed",
                tagBg: "#f5f3ff",
                border: "#ddd6fe",
              },
              {
                icon: "💸",
                title: "ส่วนลดพิเศษ 10%",
                desc: "เมื่อซื้อหวยรับทันทีส่วนลด 10% ทันที",
                tag: "10% OFF",
                tagColor: "#dc2626",
                tagBg: "#fef2f2",
                border: "#fecaca",
              },
              {
                icon: "📅",
                title: "3 งวด ไม่จำกัดใบ",
                desc: "สิทธิ์ส่วนลดใช้ได้ 3 งวดติดต่อกัน ไม่จำกัดจำนวนครั้ง",
                tag: "3 งวด",
                tagColor: "#d97706",
                tagBg: "#fffbeb",
                border: "#fde68a",
              },
            ].map((b, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 12,
                  padding: "12px 14px",
                  borderRadius: 16,
                  border: `1.5px solid ${b.border}`,
                  background: b.tagBg,
                  marginBottom: i < 2 ? 10 : 0,
                }}
              >
                <div
                  style={{
                    width: 40, height: 40,
                    borderRadius: 12,
                    background: "white",
                    border: `1.5px solid ${b.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    flexShrink: 0,
                  }}
                >
                  {b.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 900, color: "#171717", margin: "0 0 2px" }}>{b.title}</p>
                  <p style={{ fontSize: 11, color: "#737373", margin: 0, lineHeight: 1.4 }}>{b.desc}</p>
                </div>
                <span
                  style={{
                    flexShrink: 0,
                    fontSize: 10,
                    fontWeight: 800,
                    padding: "4px 8px",
                    borderRadius: 8,
                    color: b.tagColor,
                    background: "white",
                    border: `1.5px solid ${b.border}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {b.tag}
                </span>
              </div>
            ))}
          </div>

          {/* ── Footer note ── */}
          <div style={{ padding: "12px 24px 8px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 14px",
                borderRadius: 12,
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
              }}
            >
              <span style={{ color: "#16a34a", fontSize: 14, flexShrink: 0 }}>✓</span>
              <p style={{ fontSize: 12, color: "#15803d", fontWeight: 600, margin: 0, lineHeight: 1.4 }}>
                สิทธิพิเศษนี้จะถูกเพิ่มเข้าบัญชีของคุณโดยอัตโนมัติ
              </p>
            </div>
          </div>

          {/* ── CTA Button ── */}
          <div style={{ padding: "12px 24px 24px" }}>
            <button
              onClick={handleClose}
              className="churn-shimmer-btn churn-pulse"
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: 16,
                border: "none",
                color: "white",
                fontWeight: 900,
                fontSize: 14,
                letterSpacing: "0.04em",
                cursor: "pointer",
                boxShadow: "0 8px 20px rgba(220,38,38,0.35)",
                transition: "transform 0.15s, box-shadow 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"}
              onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
              onMouseDown={e => e.currentTarget.style.transform = "scale(0.98)"}
              onMouseUp={e => e.currentTarget.style.transform = "scale(1.02)"}
            >
              รับสิทธิ์เลย! 🎉
            </button>
            <p style={{ textAlign: "center", fontSize: 10, color: "#a3a3a3", marginTop: 8, fontWeight: 500 }}>
              สิทธิพิเศษนี้มีระยะเวลาจำกัด · ใช้งานได้ทันที
            </p>
          </div>
        </div>
      </div>
    </>
  );
}