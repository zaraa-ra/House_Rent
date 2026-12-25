import { useCallback, useEffect, useState } from "react";
import api from "./client.js";

// Loads data from a GET endpoint and exposes loading, error and reload.
export default function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true; // ignore an old answer when the URL changes quickly
    setState((s) => ({ ...s, loading: true, error: null }));
    api.get(url)
      .then((data) => active && setState({ data, error: null, loading: false }))
      .catch((error) => active && setState({ data: null, error: error.message, loading: false }));
    return () => { active = false; };
  }, [url, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
