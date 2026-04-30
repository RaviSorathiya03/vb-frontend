import { useEffect, useState } from "react";

const ScannerPage = () => {
  const [scannedValue, setScannedValue] = useState("");
  const [buffer, setBuffer] = useState("");

  useEffect(() => {
    let timeout = null;

    const handleKeyPress = (e) => {
    if (timeout) clearTimeout(timeout);
    console.log(e.key);


    setBuffer((prev) => prev + e.key);

    timeout = setTimeout(() => {
        setScannedValue(buffer + e.key); // Final scanned value
        setBuffer(""); // Clear buffer
      }, 100); // 100ms works well with scanner guns
    };

    window.addEventListener("keypress", handleKeyPress);

    return () => {
      window.removeEventListener("keypress", handleKeyPress);
    };
  }, [buffer]);

  return (
    <div className="min-h-screen flex items-center justify-center flex-col text-center space-y-2">
      <h1 className="text-2xl font-semibold">Scan a Barcode</h1>
      <div className="text-xl border p-4 rounded bg-gray-100 w-80">
        {scannedValue ? (
          <>
            <div>Scanned Value:</div>
            <div className="font-bold text-green-600">{scannedValue}</div>
          </>
        ) : (
          <div className="text-gray-500">Waiting for scan...</div>
        )}
      </div>
    </div>
  );
};

export default ScannerPage;
