"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Camera,
  Video,
  VideoOff,
  CheckCircle2,
  RotateCcw,
  History,
  Clock,
  FileText,
  MapPin,
  Send,
  Info,
  Trash2,
  Zap,
  Shield,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { getStatusColor, scanHistory, formatDate } from "../lib/data";

export default function UploadPage() {
  const { bins, submitReport } = useApp();
  const [activeTab, setActiveTab] = useState<"upload" | "history">("upload");
  const [captureMode, setCaptureMode] = useState<"file" | "camera">("file");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedBinId, setSelectedBinId] = useState<number>(bins[0]?.id ?? 0);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // ─── Camera lifecycle ───
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(() => {
    setCameraError(null);
    setCameraActive(true);
  }, []);

  useEffect(() => {
    if (!cameraActive) return;
    if (streamRef.current) return;

    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch {
        if (!cancelled) {
          setCameraError("Camera access denied or unavailable.");
          setCameraActive(false);
        }
      }
    })();

    return () => { cancelled = true; };
  }, [cameraActive]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      stopCamera();
      handleImageReady(dataUrl);
    }
  }, [stopCamera]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageReady(URL.createObjectURL(file));
    }
  };

  const handleImageReady = (imageUrl: string) => {
    setUploadedImage(imageUrl);
    setShowForm(true);
  };

  const handleSubmitForm = () => {
    if (uploadedImage) {
      submitReport(selectedBinId, description || "Photo uploaded", uploadedImage);
      setShowForm(false);
      setUploadSuccess(true);
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setUploadSuccess(false);
    setShowForm(false);
    setDescription("");
    setCameraError(null);
    stopCamera();
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
            <Upload size={24} style={{ color: "#10b981" }} />
            Upload
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Upload a bin photo or use your camera to report
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: "upload" as const, label: "New Upload", icon: Camera },
          { id: "history" as const, label: "Scan History", icon: History },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all"
            style={{
              background: activeTab === tab.id ? "var(--accent-glow)" : "var(--bg-card)",
              color: activeTab === tab.id ? "#10b981" : "var(--text-muted)",
              border: `1px solid ${activeTab === tab.id ? "rgba(16,185,129,0.3)" : "var(--border-color)"}`,
            }}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "upload" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Upload Area */}
          <div className="lg:col-span-2">
            <div className="card" style={{ minHeight: "380px" }}>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              <canvas ref={canvasRef} className="hidden" />

              {uploadSuccess ? (
                <div className="text-center py-12 animate-fadeInUp">
                  <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: "rgba(16,185,129,0.12)" }}>
                    <CheckCircle2 size={40} style={{ color: "#10b981" }} />
                  </div>
                  <h2 className="text-xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>Uploaded Successfully!</h2>
                  <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Your report has been added to the scan history.</p>
                  <button className="btn-primary" onClick={handleReset}>
                    <Upload size={16} /> Upload Another
                  </button>
                </div>
              ) : showForm ? (
                /* ─── Form after capture ─── */
                <div className="animate-fadeInUp">
                  <h3 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                    <FileText size={18} style={{ color: "#10b981" }} />
                    Almost there! Fill in the details
                  </h3>

                  {uploadedImage && (
                    <div className="rounded-xl overflow-hidden mb-4" style={{ maxHeight: "200px" }}>
                      <img src={uploadedImage} alt="Captured" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                        Description
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe what you see (e.g., bin overflowing, waste scattered around)..."
                        className="input"
                        style={{ minHeight: 80, resize: "vertical" }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                        <MapPin size={12} className="inline mr-1" />
                        Bin Location
                      </label>
                      <select
                        value={selectedBinId}
                        onChange={(e) => setSelectedBinId(Number(e.target.value))}
                        className="input"
                      >
                        {bins.map((bin) => (
                          <option key={bin.id} value={bin.id}>
                            {bin.name} — {bin.location}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button className="btn-primary flex-1 justify-center" onClick={handleSubmitForm}>
                        <Send size={16} /> Submit Report
                      </button>
                      <button className="btn-secondary" onClick={handleReset}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ) : !cameraActive ? (
                <>
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => setCaptureMode("file")}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
                      style={{
                        background: captureMode === "file" ? "var(--accent-glow)" : "var(--bg-input)",
                        color: captureMode === "file" ? "#10b981" : "var(--text-muted)",
                        border: `1px solid ${captureMode === "file" ? "rgba(16,185,129,0.3)" : "var(--border-color)"}`,
                      }}
                    >
                      <Upload size={16} /> Upload Photo
                    </button>
                    <button
                      onClick={() => setCaptureMode("camera")}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
                      style={{
                        background: captureMode === "camera" ? "var(--accent-glow)" : "var(--bg-input)",
                        color: captureMode === "camera" ? "#10b981" : "var(--text-muted)",
                        border: `1px solid ${captureMode === "camera" ? "rgba(16,185,129,0.3)" : "var(--border-color)"}`,
                      }}
                    >
                      <Video size={16} /> Live Camera
                    </button>
                  </div>

                  {captureMode === "file" ? (
                    <div className="upload-zone" style={{ padding: "48px 24px" }} onClick={() => fileRef.current?.click()}>
                      <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: "var(--accent-glow)" }}>
                        <Upload size={28} style={{ color: "#10b981" }} />
                      </div>
                      <p className="text-base font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Upload Bin Photo</p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>Tap to select a photo from your gallery</p>
                    </div>
                  ) : (
                    <div>
                      {cameraError ? (
                        <div className="text-center py-12 rounded-xl" style={{ background: "rgba(239,68,68,0.05)", border: "1px dashed rgba(239,68,68,0.3)" }}>
                          <VideoOff size={32} className="mx-auto mb-3" style={{ color: "#ef4444" }} />
                          <p className="text-sm font-medium mb-1" style={{ color: "#f87171" }}>Camera Unavailable</p>
                          <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>{cameraError}</p>
                          <button onClick={() => { setCameraError(null); startCamera(); }} className="btn-secondary text-xs">
                            <RotateCcw size={14} /> Retry
                          </button>
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: "var(--accent-glow)" }}>
                            <Camera size={36} style={{ color: "#10b981" }} />
                          </div>
                          <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>Point your camera at a bin</p>
                          <button onClick={startCamera} className="btn-primary">
                            <Camera size={16} /> Start Camera
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <div className="rounded-xl overflow-hidden mb-4 relative" style={{ background: "#000", aspectRatio: "16/10", maxHeight: "400px" }}>
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    <div className="absolute inset-0 pointer-events-none" style={{ border: "3px solid rgba(16,185,129,0.4)", borderRadius: "12px" }}>
                      <div className="absolute top-3 left-3 px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1" style={{ background: "rgba(0,0,0,0.6)", color: "#10b981" }}>
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> LIVE
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button className="btn-primary flex-1 justify-center" onClick={capturePhoto}>
                      <Camera size={16} /> Capture
                    </button>
                    <button className="btn-secondary" onClick={stopCamera}>
                      <VideoOff size={16} /> Stop
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: How It Works */}
          <div>
            <div className="card" style={{ position: "sticky", top: 24 }}>
              <h3 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <Info size={18} style={{ color: "#10b981" }} />
                How It Works
              </h3>
              <div className="space-y-4">
                {[
                  { step: "1", title: "Capture or Upload", desc: "Take a photo of the overflowing bin or upload from gallery", icon: Camera, color: "#10b981" },
                  { step: "2", title: "Add Details", desc: "Fill in the description and select the bin location", icon: FileText, color: "#3b82f6" },
                  { step: "3", title: "Submit Report", desc: "Your report is sent for review and added to scan history", icon: Send, color: "#f59e0b" },
                  { step: "4", title: "Earn Points", desc: "Get eco points for every validated report you submit", icon: Zap, color: "#8b5cf6" },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${item.color}15`, color: item.color }}
                    >
                      <item.icon size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{item.title}</p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-xl" style={{ background: "var(--accent-glow)", border: "1px solid rgba(16,185,129,0.2)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <Shield size={14} style={{ color: "#10b981" }} />
                  <p className="text-xs font-semibold" style={{ color: "#10b981" }}>Verified Reports</p>
                </div>
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Reports above 80% fill trigger automatic notifications to janitors for faster cleanup.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ─── Scan History ─── */
        <div>
          <div className="hidden sm:block">
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Scan ID</th>
                      <th>Bin</th>
                      <th>Fill %</th>
                      <th>Waste Type</th>
                      <th>Confidence</th>
                      <th>Location</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scanHistory.map((scan) => (
                      <tr key={scan.id}>
                        <td className="font-bold" style={{ color: "var(--text-primary)" }}>{scan.id}</td>
                        <td>{scan.binName}</td>
                        <td>
                          <span className="font-bold" style={{ color: getStatusColor(scan.fillPercentage > 80 ? "critical" : scan.fillPercentage > 50 ? "warning" : "normal") }}>
                            {scan.fillPercentage}%
                          </span>
                        </td>
                        <td className="text-xs">{scan.detectedWasteType}</td>
                        <td>{scan.confidence}%</td>
                        <td>
                          {scan.locationVerified
                            ? <span style={{ color: "#10b981" }}>Verified ✓</span>
                            : <span style={{ color: "#f59e0b" }}>Unverified</span>}
                        </td>
                        <td className="text-xs">{formatDate(scan.timestamp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="sm:hidden space-y-3">
            {scanHistory.map((scan) => (
              <div key={scan.id} className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>{scan.id}</span>
                  <span className="font-bold text-sm" style={{ color: getStatusColor(scan.fillPercentage > 80 ? "critical" : scan.fillPercentage > 50 ? "warning" : "normal") }}>
                    {scan.fillPercentage}%
                  </span>
                </div>
                <p className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>{scan.binName}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{scan.detectedWasteType}</span>
                  <span className="text-[10px] flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                    <Clock size={10} /> {formatDate(scan.timestamp)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
