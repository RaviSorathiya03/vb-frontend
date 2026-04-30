import axios from "axios";
import { serverDetails } from "@/config";
import { toast } from "react-hot-toast";

const axiosInstance = axios.create({
  baseURL: serverDetails.serverProxyURL,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = token;
      config.headers["ngrok-skip-browser-warning"] = "true";
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;

      if (status === 401 && data.code === "unauthorized") {
        localStorage.clear();
        window.location.href = "/login";
      }
      if (status === 403) {
        // localStorage.clear();
        // window.location.href = '/';
        toast.error("You are not authorized to access this store.");
        return Promise.reject(data);
      }
      if (status === 500) {
        toast.error("Internal server error");
      }

      return Promise.reject(data);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
