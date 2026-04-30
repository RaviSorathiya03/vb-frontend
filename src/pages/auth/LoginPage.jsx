"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { z } from "zod"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { accountLogin, logoutOtherDevices, storeList } from "@/services/api"
import { useMutation } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Laptop, Smartphone, Clock, MapPin, Lock, Phone, Tablet, Monitor } from "lucide-react"
import { UAParser } from "ua-parser-js"
import { dateFormateDDMMYYYY } from "@/utils/customeDateFormate"

const loginSchema = z.object({
  mobile: z
    .string()
    .min(10, "Mobile number must be 10 digits")
    .max(10, "Mobile number must be 10 digits")
    .regex(/^[0-9]+$/, "Must be only digits"),
  password: z.string(),
})

export default function LoginPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    mobile: "",
    password: "",
  })
  const [errors, setErrors] = useState({})
  const [showSessionDialog, setShowSessionDialog] = useState(false)
  const [sessionDetails, setSessionDetails] = useState(null)

  useEffect(() => {
    const checkUserAndRedirect = async () => {
      const token = localStorage.getItem("token");
      const is_root_user = localStorage.getItem("isRootUser");

      if (is_root_user) {
        navigate("/admin");
        return;
      }

      if (token) {
        try {
          const storesData = await storeList();
          const stores = storesData.filter((store) => {
            return store.has_permission === true
          })
          if (storesData && storesData.length > 0) {
            navigate(`/stores/${stores[0].id}`);
          } else {
            toast.error("No stores found. Please contact your administrator.");
            navigate("/stores");
          }
        } catch (error) {
          console.error("Error fetching store list:", error);
          toast.error("An error occurred while loading stores.");
        }
      }
    }; checkUserAndRedirect();
  }, [navigate]);

  const logoutOtherDevicesMutation = useMutation({
    mutationFn: (sessionId) => logoutOtherDevices(sessionId),
    onSuccess: () => {
      toast.success("Logged out from other devices")
      loginMutation.mutate({
        phone_number: formData.mobile.trim(),
        password: formData.password.trim(),
      })
    },
    onError: (error) => {
      console.error("Logout error:", error)
      toast.error("Failed to logout from other devices")
    },
  })

  const loginMutation = useMutation({
    mutationFn: (data) => accountLogin(data),
    onSuccess: (data) => {
      const token = data?.token
      const user = data?.user
      localStorage.setItem("token", token)

      localStorage.setItem("user", JSON.stringify(user))
      navigate(`/verify-otp?token=${token}`)
      toast.success("OTP sent successfully")
    },
    onError: (error) => {
      if (error?.details?.sessions && error?.details?.sessions.length > 0) {
        setSessionDetails(error.details.sessions[0])
        localStorage.setItem("token", error.details.token)
        console.log(error.details)
        // localStorage.setItem("user", JSON.stringify(error.details.sessions[0].user))
        setShowSessionDialog(true)
      } else {
        toast.error(error.message || "Login failed")
      }
    },
  })

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      loginSchema.parse(formData)
      loginMutation.mutate({
        phone_number: formData.mobile.trim(),
        password: formData.password.trim(),
      })
    } catch (error) {
      const formattedErrors = {}
      error.errors.forEach((err) => {
        formattedErrors[err.path[0]] = err.message
      })
      setErrors(formattedErrors)
      toast.error("Please check your input and try again")
    }
  }

  const handleLogoutOtherDevices = () => {
    if (sessionDetails?.id) {
      logoutOtherDevicesMutation.mutate(sessionDetails.id)
      setShowSessionDialog(false)
    }
  }


  const getDeviceInfo = (userAgent) => {
    if (!userAgent) return { icon: <Laptop className="h-20 w-20 mr-2" />, name: "Unknown Device" }

    const parser = new UAParser(userAgent)
    console.log(parser)
    const result = parser.getResult()
    const device = result.device.type || ""
    const browser = result.browser.name || "Unknown Browser"
    const os = result.os.name || "Unknown OS"
    const deviceModel = result.device.model || ""

    let icon
    let deviceName

    switch (device.toLowerCase()) {
      case "mobile":
        icon = <Smartphone className="h-20 w-20 mr-2" />
        deviceName = deviceModel ? `${deviceModel} (${browser} on ${os})` : `${browser} on ${os} Mobile`
        break
      case "tablet":
        icon = <Tablet className="h-20 w-20 mr-2" />
        deviceName = deviceModel ? `${deviceModel} (${browser} on ${os})` : `${browser} on ${os} Tablet`
        break
      case "smarttv":
        icon = <Monitor className="h-20 w-20 mr-2" />
        deviceName = `${browser} on Smart TV`
        break
      default:
        icon = <Laptop className="h-20 w-20 mr-2" />
        deviceName = `${browser} on ${os}`
    }

    return { icon, name: deviceName }
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "Unknown"
    const date = new Date(dateString)
    return dateFormateDDMMYYYY(dateString) // Use custom date format function
  }

  // Required field indicator
  const RequiredIndicator = () => <span className="text-red-500 ml-1">*</span>

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-md mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-800">Welcome Back</h1>
        <p className="text-slate-500 mt-2">Sign in to access your account</p>
      </div>

      <Card className="w-full max-w-md border-slate-200 shadow-lg">
        <CardHeader className="space-y-1 pb-4">
          <CardTitle className="text-2xl font-bold text-center">Login</CardTitle>
          <CardDescription className="text-center">Enter your credentials to continue</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="mobile" className="flex items-center">
                Mobile Number
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="Enter your 10-digit mobile number"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="pl-10"
                />
              </div>
              {errors.mobile && <p className="text-sm text-red-500 font-medium">{errors.mobile}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center">
                Password
                <RequiredIndicator />
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSubmit(e)
                    }
                  }}
                  className="pl-10"
                />
              </div>
              {errors.password && <p className="text-sm text-red-500 font-medium">{errors.password}</p>}
            </div>

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary text-white py-2 h-11 font-medium"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Logging in..." : "Login"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex justify-center border-t pt-4 pb-6">
          <p className="text-sm text-slate-500">
            Don't have an account?{" "}
            <a href="#" className="text-primary font-medium hover:underline">
              Contact Support
            </a>
          </p>
        </CardFooter>
      </Card>

      {/* Active Session Dialog */}
      <Dialog open={showSessionDialog} onOpenChange={setShowSessionDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Already Logged In</DialogTitle>
            <DialogDescription>
              Your account is already logged in on another device. Please log out from the other device or continue with
              this device.
            </DialogDescription>
          </DialogHeader>

          {sessionDetails && (
            <div className="space-y-2 py-4">
              <div className="rounded-lg border p-4 space-y-2 bg-slate-50">
                <div className="flex items-center">
                  {getDeviceInfo(sessionDetails.user_agent).icon}
                  <span className="font-medium">{getDeviceInfo(sessionDetails.user_agent).name}</span>
                </div>

                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>Logged in: {formatDate(sessionDetails.created_at)}</span>
                </div>

                {sessionDetails.ip_address && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>IP Address: {sessionDetails.ip_address}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter className="flex flex-col sm:flex-row sm:justify-between gap-2">
            <Button variant="outline" onClick={() => setShowSessionDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleLogoutOtherDevices}
              disabled={logoutOtherDevicesMutation.isPending}

            >
              {logoutOtherDevicesMutation.isPending ? "Logging out..." : "Logout Other Device & Continue"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
