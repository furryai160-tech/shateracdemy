"use client";

import { useEffect } from "react";
import disableDevtool from "disable-devtool";

export default function DisableDevTools() {
  useEffect(() => {
    // Only run in production mode to allow development inspection
    if (process.env.NODE_ENV !== "production") {
      return;
    }

    try {
      disableDevtool({
        // A token to bypass devtools protection in production if needed, e.g. append ?ddtk=dev_bypass to URL
        tkName: "ddtk",
        disableMenu: true,
        clearLog: true,
        ondevtoolopen() {
          console.clear();
          console.log(
            "%cعذراً! غير مسموح بفتح أدوات المطورين (Inspect Element) في هذه المنصة لحماية المحتوى والدروس.",
            "color: red; font-size: 20px; font-weight: bold; font-family: sans-serif; text-shadow: 1px 1px 2px black; padding: 10px;"
          );
        }
      });
    } catch (error) {
      console.error("DisableDevtool error:", error);
    }
  }, []);

  return null;
}
