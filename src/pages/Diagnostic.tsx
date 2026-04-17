import { useEffect } from "react";

const Diagnostic = () => {
  useEffect(() => {
    console.log("✅ App Loaded Successfully");
  }, []);

  return (
    <div className="text-white p-10">
      <h1 className="text-2xl">Diagnostic Page</h1>
      <p>If you see this, routing works fine.</p>
    </div>
  );
};

export default Diagnostic;