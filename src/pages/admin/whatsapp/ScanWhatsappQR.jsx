import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import QRCode from "react-qr-code";
import { Loader2, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { serverDetails } from "@/config";



export default function WhatsAppDetails() {
  const { whatsAppId } = useParams();
  const [qr, setQr] = useState(null);
  const [status, setStatus] = useState("connecting");
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    setStatus("connecting");
    setError(null);
    setQr(null);

    const socket = io(serverDetails.serverProxyURL, {
      transports: ["websocket"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      secure: true,
    }).on("error", (err) => {
      setStatus("error");
      setError("Connection error: " + err.message);
      console.log(err);
    });
    socketRef.current = socket;

    socket.on("connect", () => setStatus("connected"));
    socket.on("disconnect", () => setStatus("disconnected"));

    socket.on("whatsapp-ready", (data) => {
      if (data.id === whatsAppId) setStatus("ready");
    });

    socket.on("whatsapp-qr", (payload) => {
      // payload can be { id, qr } or an array of such objects
      if (Array.isArray(payload)) {
        const found = payload.find((item) => item.id === whatsAppId);
        if (found) setQr(found.qr);
      } else if (payload.id === whatsAppId) {
        setQr(payload.qr);
      }
      setStatus("qr");
    });

    socket.on("whatsapp-authenticated", (id) => {
      if (id === whatsAppId) setStatus("authenticated");
    });

    socket.on("whatsapp-auth-failure", (id) => {
      if (id === whatsAppId) {
        setStatus("auth_failure");
        setError("Authentication failed. Please try again.");
      }
    });

    socket.on("whatsapp-disconnected", (id) => {
      if (id === whatsAppId) {
        setStatus("disconnected");
        setError("WhatsApp disconnected.");
      }
    });

    socket.on("connect_error", (err) => {
      setStatus("error");
      setError("Connection error: " + err.message);
    });

 
  }, [whatsAppId]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <h1 className="text-2xl font-bold mb-4">WhatsApp QR Scan</h1>
      {status === "connecting" && (
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span>Connecting to WhatsApp service...</span>
        </div>
      )}
      {status === "connected" && (
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span>Waiting for QR code...</span>
        </div>
      )}
      {status === "qr" && qr && (
        <div className="flex flex-col items-center gap-2">
          <QRCode value={qr} size={256} />
          <span className="text-lg font-semibold">Scan this QR code with your WhatsApp app</span>
        </div>
      )}
      {status === "ready" && (
        <div className="flex flex-col items-center gap-2 text-green-600">
          <CheckCircle2 className="h-8 w-8" />
          <span>WhatsApp is ready!</span>
        </div>
      )}
      {status === "authenticated" && (
        <div className="flex flex-col items-center gap-2 text-green-600">
          <CheckCircle2 className="h-8 w-8" />
          <span>WhatsApp authenticated successfully!</span>
        </div>
      )}
      {status === "auth_failure" && (
        <div className="flex flex-col items-center gap-2 text-red-600">
          <XCircle className="h-8 w-8" />
          <span>{error}</span>
        </div>
      )}
      {status === "disconnected" && (
        <div className="flex flex-col items-center gap-2 text-red-600">
          <AlertCircle className="h-8 w-8" />
          <span>{error}</span>
        </div>
      )}
      {status === "error" && (
        <div className="flex flex-col items-center gap-2 text-red-600">
          <AlertCircle className="h-8 w-8" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
