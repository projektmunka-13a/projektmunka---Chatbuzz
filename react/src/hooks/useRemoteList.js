// Általános hook egy szerverről érkező lista betöltéséhez:
// adat, betöltési állapot, hibaüzenet és újratöltés.
// A "load" egy Promise-t adó függvény; ha a "deps" valamelyike változik, a lista újratöltődik.
import { useEffect, useState } from "react";

export default function useRemoteList(load, deps = []) {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    load()
      .then((result) => {
        if (isCancelled) return;
        setData(Array.isArray(result) ? result : []);
        setError("");
      })
      .catch((loadError) => {
        if (!isCancelled) setError(loadError.message);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    // Ha a komponens közben megszűnik, a válasz már ne írjon az állapotba.
    return () => {
      isCancelled = true;
    };
  }, [reloadCount, ...deps]);

  const reload = () => setReloadCount((count) => count + 1);

  return { data, isLoading, error, reload };
}