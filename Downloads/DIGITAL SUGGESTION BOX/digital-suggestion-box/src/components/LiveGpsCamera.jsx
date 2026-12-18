import React, { useRef, useState, useEffect } from "react";

export default function LiveGpsCamera({ gpsText, onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState("");
  const [facingMode, setFacingMode] = useState("environment");

  useEffect(() => {
    let active = true;

    async function startCamera() {
      setError("");
      // Stop any previous stream before switching cameras
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setError(
          "Camera permission denied or unavailable. Please allow Camera access in Chrome."
        );
      }
    }

    startCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facingMode]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth;
    const height = video.videoHeight;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    // Draw live video frame
    ctx.drawImage(video, 0, 0, width, height);

    // Draw GPS watermark bar at the bottom
    const barHeight = Math.max(90, Math.round(height * 0.14));
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(0, height - barHeight, width, barHeight);

    const fontSize = Math.max(18, Math.round(width * 0.032));
    ctx.fillStyle = "#4ade80";
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillText("Namma Ward • GPS Verified Photo", 20, height - barHeight + fontSize + 10);

    ctx.fillStyle = "#ffffff";
    ctx.font = `${Math.round(fontSize * 0.85)}px sans-serif`;
    const now = new Date().toLocaleString("en-IN");
    ctx.fillText(`Location: ${gpsText || "GPS Unavailable"}`, 20, height - barHeight + fontSize * 2.1 + 12);
    ctx.fillText(`Time: ${now}`, 20, height - barHeight + fontSize * 3.1 + 14);

    // Convert canvas to a File object for your existing upload handler
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `namma-ward-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        onCapture(file);
        onClose();
      },
      "image/jpeg",
      0.9
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-3">
      <div className="relative w-full max-w-md bg-black rounded-2xl overflow-hidden shadow-2xl border border-gray-700">
        {error ? (
          <div className="p-8 text-center text-white">
            <p className="text-red-400 font-medium mb-4">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 rounded-lg text-sm"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-[65vh] object-cover"
            />
            {/* Live GPS Overlay Preview */}
            <div className="absolute bottom-20 left-0 right-0 bg-black/60 text-white px-4 py-2 text-xs">
              <p className="font-semibold text-green-400">
                Namma Ward • GPS Verified
              </p>
              <p>📍 {gpsText || "Fetching GPS..."}</p>
            </div>

            {/* Camera Controls */}
            <div className="flex items-center justify-around bg-black py-4 px-6">
              <button
                type="button"
                onClick={onClose}
                className="text-white text-sm px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCapture}
                className="w-16 h-16 rounded-full bg-white border-4 border-green-500 active:scale-95 transition"
                aria-label="Capture Photo"
              />

              <button
                type="button"
                onClick={() =>
                  setFacingMode((prev) =>
                    prev === "environment" ? "user" : "environment"
                  )
                }
                className="text-white text-sm px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700"
              >
                Flip
              </button>
            </div>
          </>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}