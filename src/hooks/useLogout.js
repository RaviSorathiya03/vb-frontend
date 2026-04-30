// add mutation for log out
import { useMutation } from "@tanstack/react-query"
import { accountLogout } from "@/services/api"
import { useNavigate } from "react-router-dom"
import { toast } from "react-hot-toast"

function useLogout() {
  const navigate = useNavigate()

  const mutation = useMutation({
    mutationFn: accountLogout,
    onSuccess: () => {
      toast.success("Logged out successfully")
      navigate("/login")
    },
    onError: (error) => {
     console.log("Logout error:", error)
      toast.error(error?.message || "Failed to log out")
    },
  })

  return mutation
}

export default useLogout