import { useState, useRef, useEffect } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { FiDownload, FiPrinter, FiExternalLink, FiShare2, FiRefreshCw, FiCheck } from "react-icons/fi";
import { RiLeafLine } from "react-icons/ri";
import { toast } from "react-hot-toast";

export default function QRCodePage() {
  const canvasRef = useRef(null);

  // Configured public URL or fallback to current origin
  const defaultUrl =
    import.meta.env.VITE_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:5173");

  const [targetUrl, setTargetUrl] = useState(defaultUrl);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!targetUrl && typeof window !== "undefined") {
      setTargetUrl(window.location.origin);
    }
  }, [targetUrl]);

  const downloadQR = () => {
    const canvas = canvasRef.current?.querySelector("canvas");
    if (!canvas) {
      toast.error("Could not generate QR image for download");
      return;
    }
    const link = document.createElement("a");
    link.download = "kisan-dukaan-qr.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast.success("QR code downloaded as PNG!");
  };

  const printQR = () => {
    window.print();
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    toast.success("Store URL copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const isLocal = targetUrl.includes("localhost") || targetUrl.includes("127.0.0.1");

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4faf5] via-white to-[#edf7f0] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg animate-fadeIn">

        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-2 text-white shadow-md">
            <RiLeafLine size={28} />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Kisan Dukaan</h1>
          <p className="text-gray-500 text-sm mt-0.5">Quick Access & Table / Store QR Code</p>
        </div>

        {/* QR Card (Print-friendly) */}
        <div
          id="qr-print-area"
          className="bg-white rounded-3xl border border-gray-100 shadow-md p-6 sm:p-8 text-center"
        >
          {/* QR Canvas with Logo excavation */}
          <div
            ref={canvasRef}
            className="flex items-center justify-center mb-5"
          >
            <div className="p-4 bg-white border-4 border-green-600 rounded-3xl shadow-sm inline-block">
              <QRCodeCanvas
                value={targetUrl || "http://localhost:5173"}
                size={230}
                level="H" // High error correction
                includeMargin={true}
              />
            </div>
          </div>

          <h2 className="text-xl font-extrabold text-gray-900 mb-1">
            Scan to Shop Groceries
          </h2>
          <p className="text-xs text-gray-500 mb-4 max-w-xs mx-auto">
            Scan using any smartphone camera or QR reader to open Kisan Dukaan directly.
          </p>

          {/* Current URL bar */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-2.5 flex items-center justify-between gap-2 text-left mb-4">
            <div className="overflow-hidden flex-1 pl-1">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                {isLocal ? "Local Testing URL" : "Configured Public URL"}
              </p>
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono font-semibold text-green-700 truncate block hover:underline"
              >
                {targetUrl}
              </a>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={copyUrl}
                className="p-2 text-gray-500 hover:text-green-700 hover:bg-white rounded-xl transition shadow-2xs"
                title="Copy URL"
              >
                {copied ? <FiCheck size={14} className="text-green-600" /> : <FiShare2 size={14} />}
              </button>
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-500 hover:text-green-700 hover:bg-white rounded-xl transition shadow-2xs"
                title="Open in new tab"
              >
                <FiExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Status Note */}
          {isLocal ? (
            <div className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-left mb-2">
              <span className="font-bold">ℹ️ Local Testing Active:</span> For external mobile phones on different networks, configure <code className="font-mono bg-white px-1 py-0.5 rounded text-[10px]">VITE_PUBLIC_SITE_URL</code> in <code className="font-mono bg-white px-1 py-0.5 rounded text-[10px]">frontend/.env</code> with your deployed domain (e.g. Vercel).
            </div>
          ) : (
            <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-left mb-2">
              <span className="font-bold">✓ Production Ready:</span> This QR code is configured for public distribution using your live HTTPS domain.
            </div>
          )}

          <p className="text-[11px] text-gray-400 border-t border-gray-100 pt-3 mt-4">
            🌿 Kisan Dukaan · 10–20 Min Grocery Delivery
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-5 print:hidden">
          <button
            onClick={downloadQR}
            className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 active:scale-95 text-white font-bold text-sm py-3 rounded-2xl shadow-sm transition"
          >
            <FiDownload size={16} /> Download PNG
          </button>
          <button
            onClick={printQR}
            className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-gray-300 active:scale-95 text-gray-700 font-bold text-sm py-3 rounded-2xl shadow-sm transition"
          >
            <FiPrinter size={16} /> Print Flyer
          </button>
        </div>

        {/* Back Link */}
        <div className="text-center mt-4 print:hidden">
          <a
            href="/customer"
            className="text-xs text-green-700 hover:underline font-semibold"
          >
            ← Back to Store Homepage
          </a>
        </div>

        {/* Print Styles */}
        <style>{`
          @media print {
            body * { visibility: hidden; }
            #qr-print-area, #qr-print-area * { visibility: visible; }
            #qr-print-area {
              position: fixed;
              left: 50%;
              top: 50%;
              transform: translate(-50%, -50%);
              width: 80%;
              box-shadow: none;
              border: 1px solid #ddd;
            }
          }
        `}</style>

      </div>
    </div>
  );
}
