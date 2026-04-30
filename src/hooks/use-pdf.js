import { useState } from "react";
import toast from "react-hot-toast";
import { downloadPDF, printPDF } from "../utils/pdf-utils";
import { useProfile } from "./use-profile";
import { useParams } from "react-router-dom";
import { serverDetails } from "@/config";

export const usePdfOperations = () => {
  const { storeId } = useParams();
  const { data: storeData } = useProfile(storeId);
  const profileData = {
    name: storeData?.name || "Vora Brothers",
    address: storeData?.address || "1234567890",
    phone_number: storeData?.phone_number || "1234567890",
    email: storeData?.email || "test@test.com",
    logo:
      serverDetails.serverProxyURL + "files/" + storeData?.logo || "/try.jpg",
  };
  const [state, setState] = useState({
    loading: false,
    operationType: null,
  });

  const handleOperation = async (operation, handler, billData, phoneNumber) => {
    setState({ loading: true, operationType: operation });

    try {
      await handler(
        {
          ...billData,
          shop_info: {
            name: profileData?.name,
            address: profileData?.address,
            primary_number: profileData?.phone_number,
            email: profileData?.email,
            logo: profileData?.logo,
          },
        },
        phoneNumber
      );
      return true;
    } catch (error) {
      console.error(`${operation} operation failed:`, error);
      return false;
    } finally {
      setState({ loading: false, operationType: null });
    }
  };

  const downloadBill = async (billData, size) => {
    const success = await handleOperation(
      "download",
      async (data) => {
        const fileName = billData.fileName;
        await downloadPDF(data, fileName, size);
      },
      billData
    );

    if (success) {
      toast.success("Download Successfully");
    } else {
      toast.error("Download Failed");
    }
  };

  const printBill = async (billData, size) => {
    await handleOperation(
      size === "A5" ? "a5Print" : "a4Print",
      async (data) => {
        const fileName = billData.fileName;
        await printPDF(data, fileName, size);
      },
      billData
    );
  };

  return {
    pdfOperations: {
      download: downloadBill,
      print: printBill,
    },
    isLoading: state.loading,
    currentOperation: state.operationType,
  };
};
