"use client"

import { useState } from "react"
import {
  Loader2,
  MessageSquare,
  ToggleLeft,
  RefreshCw,
  Check,
  AlertCircle,
  Info,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { toast } from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import QRCode from "react-qr-code"

// Fake WhatsApp data
const fakeWhatsappData = {
  isConnected: false,
  phoneNumber: "+91 9876543210",
  lastConnected: "2023-04-13T10:30:00Z",
}

// Fake QR code value
const fakeQrCodeValue = "https://wa.me/1234567890?text=Hello%20World"

export default function WhatsAppIntegration() {
  const [isEnabled, setIsEnabled] = useState(fakeWhatsappData.isConnected)
  const [connectionStatus, setConnectionStatus] = useState("disconnected")
  const [qrCodeString, setQrCodeString] = useState(null)
  const [qrCodeExpired, setQrCodeExpired] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [qrCodeExpiryProgress, setQrCodeExpiryProgress] = useState(100)
  const [recentMessages, setRecentMessages] = useState([
    { id: 1, type: "invoice", status: "delivered", recipient: "+91 8765432109", sentAt: "2023-04-12T14:30:00Z" },
    { id: 2, type: "bill", status: "read", recipient: "+91 7654321098", sentAt: "2023-04-11T10:15:00Z" },
    { id: 3, type: "reminder", status: "failed", recipient: "+91 6543210987", sentAt: "2023-04-10T16:45:00Z" },
  ])

  // Request QR code
  const requestNewQrCode = () => {
    setIsLoading(true)
    setQrCodeString(null)
    setQrCodeExpired(false)
    setQrCodeExpiryProgress(100)

    // Simulate API call
    setTimeout(() => {
      setQrCodeString(fakeQrCodeValue)
      setConnectionStatus("qr_received")
      setIsLoading(false)
      toast.success("WhatsApp QR code received. Please scan with your phone.")

      // Start the expiry countdown
      startExpiryCountdown()
    }, 1500)
  }

  // Start QR code expiry countdown
  const startExpiryCountdown = () => {
    // QR code expires after 60 seconds
    const expiryTime = 60 // seconds
    const intervalTime = 100 // ms
    const steps = (expiryTime * 1000) / intervalTime
    let remaining = steps

    const interval = setInterval(() => {
      remaining--
      const progressPercentage = (remaining / steps) * 100
      setQrCodeExpiryProgress(progressPercentage)

      if (remaining <= 0) {
        clearInterval(interval)
        if (connectionStatus === "qr_received") {
          setQrCodeExpired(true)
          toast.error("QR Code expired. Please request a new one.")
        }
      }
    }, intervalTime)

    return () => clearInterval(interval)
  }

  // Handle toggle change
  const handleToggleChange = (checked) => {
    setIsEnabled(checked)

    if (checked) {
      setConnectionStatus("connecting")
      requestNewQrCode()
    } else {
      setConnectionStatus("disconnected")
      setQrCodeString(null)
      toast.success("WhatsApp disconnected")
    }
  }

  // Simulate successful connection after scanning QR code
  const simulateSuccessfulConnection = () => {
    setConnectionStatus("authenticated")
    setQrCodeString(null)
    toast.success("WhatsApp authenticated successfully!")

    // Simulate connection completion
    setTimeout(() => {
      setConnectionStatus("connected")
      toast.success("WhatsApp is ready to use!")
    }, 2000)
  }

  // Get status badge based on connection status
  const getStatusBadge = () => {
    switch (connectionStatus) {
      case "connected":
        return (
          <Badge variant="outline" className="ml-2 bg-green-50 text-green-700 border-green-200">
            Connected
          </Badge>
        )
      case "authenticated":
        return (
          <Badge variant="outline" className="ml-2 bg-blue-50 text-primary border-blue-200">
            Authenticated
          </Badge>
        )
      case "qr_received":
        return (
          <Badge variant="outline" className="ml-2 bg-yellow-50 text-yellow-700 border-yellow-200">
            Scan QR Code
          </Badge>
        )
      case "connecting":
        return (
          <Badge variant="outline" className="ml-2 bg-yellow-50 text-yellow-700 border-yellow-200">
            Connecting...
          </Badge>
        )
      default:
        return null
    }
  }

  // Get message status icon
  const getMessageStatusIcon = (status) => {
    switch (status) {
      case "delivered":
        return <Check className="h-4 w-4 text-primary" />
      case "read":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center text-xl">
                <MessageSquare className="h-5 w-5 mr-2 text-green-600" />
                WhatsApp Integration
                {getStatusBadge()}
              </CardTitle>
              <CardDescription className="mt-1.5">
                Connect WhatsApp to send invoices and bills to clients.
              </CardDescription>
            </div>
            <Switch
              checked={isEnabled}
              onCheckedChange={handleToggleChange}
              disabled={connectionStatus === "connecting" || connectionStatus === "authenticated"}
            />
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          <div className="space-y-6">
            {isEnabled ? (
              <>
                {/* QR Code Display */}
                {connectionStatus === "qr_received" && qrCodeString && (
                  <div className="flex flex-col md:flex-row gap-6 items-center">
                    <div className="w-full md:w-auto flex flex-col items-center">
                      <div className="relative">
                        <div className="border-2 p-4  rounded-md shadow-sm">
                          <QRCode value={qrCodeString} size={200} level="H" className="w-48 h-48" />

                          {qrCodeExpired && (
                            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-md">
                              <p className="text-white font-medium mb-2">QR Code Expired</p>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={requestNewQrCode}
                                className=" hover:bg-gray-100"
                              >
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Request New QR
                              </Button>
                            </div>
                          )}
                        </div>
                        {!qrCodeExpired && (
                          <div className="mt-2">
                            <Progress value={qrCodeExpiryProgress} className="h-1" />
                            <p className="text-xs text-center mt-1 text-muted-foreground">
                              QR Code expires in {Math.ceil(qrCodeExpiryProgress * 0.6)} seconds
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex justify-center gap-2">
                        <Button variant="outline" size="sm" onClick={requestNewQrCode} disabled={isLoading}>
                          {isLoading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Requesting...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Refresh QR Code
                            </>
                          )}
                        </Button>

                        {/* For demo purposes only - simulate successful connection */}
                        <Button
                          variant="default"
                          size="sm"
                          onClick={simulateSuccessfulConnection}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Simulate Successful Scan
                        </Button>
                      </div>
                    </div>

                    <div className="w-full md:w-1/2">
                      <Alert className="bg-blue-50 border-blue-200">
                        <Info className="h-4 w-4 text-primary" />
                        <AlertTitle className="text-primary">How to connect WhatsApp</AlertTitle>
                        <AlertDescription className="text-primary">
                          <ol className="list-decimal list-inside space-y-1 mt-2 text-sm">
                            <li>Open WhatsApp on your phone</li>
                            <li>Tap Menu or Settings and select WhatsApp Web</li>
                            <li>Point your phone to this screen to scan the QR code</li>
                            <li>Keep your phone connected to the internet during use</li>
                          </ol>
                        </AlertDescription>
                      </Alert>
                    </div>
                  </div>
                )}

                {/* Connecting/loading */}
                {connectionStatus === "connecting" && !qrCodeString && (
                  <div className="flex flex-col items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">Requesting WhatsApp QR code...</p>
                  </div>
                )}

                {/* Connected state */}
                {connectionStatus === "connected" && (
                  <div className="space-y-6">
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertTitle className="text-green-800">WhatsApp Connected</AlertTitle>
                      <AlertDescription className="text-green-700">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-sm">
                          <div>
                            <span className="font-medium">Connected phone:</span> {fakeWhatsappData.phoneNumber}
                          </div>
                          <div>
                            <span className="font-medium">Last connected:</span>{" "}
                            {new Date(fakeWhatsappData.lastConnected).toLocaleString()}
                          </div>
                        </div>
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                      <h3 className="text-lg font-medium">Recent Messages</h3>
                      <div className="border rounded-md divide-y">
                        {recentMessages.map((message) => (
                          <div key={message.id} className="p-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <MessageSquare className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-sm">
                                  {message.type.charAt(0).toUpperCase() + message.type.slice(1)} sent to{" "}
                                  {message.recipient}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(message.sentAt).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center">
                              {getMessageStatusIcon(message.status)}
                              <span className="ml-1 text-xs capitalize">{message.status}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Authenticated state */}
                {connectionStatus === "authenticated" && (
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div className="flex items-center">
                      <Loader2 className="h-4 w-4 mr-2 animate-spin text-primary" />
                      <span className="font-medium text-primary">WhatsApp authenticated. Preparing connection...</span>
                    </div>
                    <Progress value={50} className="h-1 mt-4" />
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col md:flex-row items-center gap-6 py-6">
                <div className="w-full md:w-1/3 flex justify-center">
                  <div className="h-32 w-32 rounded-full bg-muted flex items-center justify-center">
                    <ToggleLeft className="h-16 w-16 text-muted-foreground" />
                  </div>
                </div>
                <div className="w-full md:w-2/3 space-y-2 text-center md:text-left">
                  <h3 className="text-lg font-medium">WhatsApp integration is currently disabled</h3>
                  <p className="text-muted-foreground">
                    Enable WhatsApp integration to send invoices and bills directly to your clients via WhatsApp. This
                    allows for faster communication and improved client experience.
                  </p>
                  <Button onClick={() => handleToggleChange(true)} className="bg-green-600 hover:bg-green-700">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Enable WhatsApp Integration
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  )
}
