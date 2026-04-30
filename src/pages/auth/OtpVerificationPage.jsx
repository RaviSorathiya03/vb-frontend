"use client"

import { useState, useEffect, useRef } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { z } from "zod"
import toast from "react-hot-toast"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { storeList, verifyOtp, resendOtp } from "@/services/api"
import { Loader2 } from 'lucide-react'

const otpSchema = z.object({
  otp: z
    .string()
    .length(6, "OTP must be 6 digits")
    .regex(/^[0-9]+$/, "Must be only digits"),
})

export default function OtpVerificationPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""])
  const inputRefs = useRef([])
  const [timeLeft, setTimeLeft] = useState(120) // 2 minutes in seconds
  const [canResend, setCanResend] = useState(false)

  // Fetch stores data
  const {
    data: stores = [],
    isLoading: isLoadingStores,
    isError: isStoresError,
  } = useQuery({
    queryKey: ["stores"],
    queryFn: storeList,
    enabled: false,
  })

  useEffect(() => {
    if (!token) {
      toast.error("No token provided")
      navigate("/login")
      return
    }

    // Start countdown timer
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer)
          setCanResend(true)
          return 0
        }
        return prevTime - 1
      })
    }, 1000)

    // Focus the first input when component mounts
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus()
    }

    return () => clearInterval(timer)
  }, [token, navigate])

  // Handle keydown events for the OTP inputs
  const handleKeyDown = (e, index) => {
    // If backspace is pressed and current field is empty, move to previous field
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1].focus()
    }
  }

  // Handle input change for OTP fields
  const handleChange = (e, index) => {
    const value = e.target.value.replace(/\D/g, "")
    
    if (value.length <= 1) {
      // Update the OTP values array
      const newOtpValues = [...otpValues]
      newOtpValues[index] = value
      setOtpValues(newOtpValues)
      
      if (value && index < 5) {
        inputRefs.current[index + 1].focus()
      }
    }
  }

  // Handle paste event for OTP
  const handlePaste = (e) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    
    if (pastedData) {
      const newOtpValues = [...otpValues]
      
      // Fill in as many digits as were pasted
      for (let i = 0; i < pastedData.length; i++) {
        if (i < 6) {
          newOtpValues[i] = pastedData[i]
        }
      }
      
      setOtpValues(newOtpValues)
      
      // Focus the next empty input or the last input if all are filled
      const nextEmptyIndex = newOtpValues.findIndex(val => val === "")
      if (nextEmptyIndex !== -1) {
        inputRefs.current[nextEmptyIndex].focus()
      } else {
        inputRefs.current[5].focus()
      }
    }
  }

  // Verify OTP mutation
  const verifyOtpMutation = useMutation({
    mutationFn: (data) => verifyOtp({ token: token, code: data.otp }),
    onSuccess: async (data) => {
      toast.success("OTP verified successfully")

      // Store user data in localStorage
      if (data.token) {
        localStorage.setItem("token", data.token)
      }
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user))
        localStorage.setItem("isRootUser", data.user.is_root_user)
      }
      if (data.user.is_root_user) {
        navigate("/admin")
        return;
      } 

      try {
        // Fetch stores after successful verification
        const storesData = await storeList();
        
        if (storesData && storesData.length > 0) {
          // Navigate to the first store
          // navigate(`/stores/${storesData[0].id}`)
          const stores = storesData.filter((store) => {
            return store.has_permission === true
          })
          navigate(`/stores/${stores[0].id}`)
        } else {
          navigate("/stores")
          toast.error("No stores found. Please contact your administrator.")
        }
      } catch (error) {
        console.error("Error fetching stores:", error)
        toast.error("Failed to load stores. Please try again.")
        navigate("/stores")
      }
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to verify OTP")
    },
  })

  // Resend OTP mutation
  const resendOtpMutation = useMutation({
    mutationFn: () => resendOtp(token),
    onSuccess: () => {
      toast.success("OTP resent successfully")
      setTimeLeft(120)
      setCanResend(false)
      
      // Clear OTP fields and focus the first one
      setOtpValues(["", "", "", "", "", ""])
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus()
      }
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to resend OTP")
    },
  })

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const otpString = otpValues.join("")

    try {
      // Validate OTP format
      otpSchema.parse({ otp: otpString })

      // Submit OTP for verification
      verifyOtpMutation.mutate({ otp: otpString })
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message)
      }
    }
  }

  const handleResendOtp = () => {
    if (canResend) {
      resendOtpMutation.mutate()
    }
  }

  // Check if all OTP fields are filled
  const isOtpComplete = otpValues.every(val => val !== "")

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Verify OTP</CardTitle>
          <CardDescription>Enter the OTP sent to your mobile number</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="space-y-2">
              <Label htmlFor="otp-1">Enter OTP</Label>
              <div className="flex gap-2 justify-between">
                {otpValues.map((digit, index) => (
                  <input
                    key={index}
                    ref={el => inputRefs.current[index] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(e, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    disabled={verifyOtpMutation.isPending}
                    className="w-10 h-12 text-center text-lg font-semibold border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 disabled:opacity-50"
                    aria-label={`Digit ${index + 1} of OTP`}
                  />
                ))}
              </div>
            </div>

            <div className="text-sm text-center space-y-2">
              <p className="text-muted-foreground">Time remaining: {formatTime(timeLeft)}</p>
              {canResend && (
                <Button
                  type="button"
                  variant="link"
                  className="p-0 h-auto font-semibold"
                  onClick={handleResendOtp}
                  disabled={resendOtpMutation.isPending}
                >
                  {resendOtpMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      Resending...
                    </>
                  ) : (
                    "Didn't receive OTP? Click to resend"
                  )}
                </Button>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={verifyOtpMutation.isPending || !isOtpComplete}
            >
              {verifyOtpMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify OTP"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
