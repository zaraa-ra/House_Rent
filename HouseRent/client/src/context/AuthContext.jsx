import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api, { tokenStore } from "../api/client.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!tokenStore.get());

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // After a page refresh, use the saved token to load the user again.
  useEffect(() => {
    if (tokenStore.get()) {
      api.get("/users/me").then((data) => setUser(data.user)).catch(() => {}).finally(() => setReady(true));
    }
    window.addEventListener("session-expired", logout);
    return () => window.removeEventListener("session-expired", logout);
  }, [logout]);

  // Used by both forms: path is "login" or "register".
  const authenticate = useCallback(async (path, values) => {
    const data = await api.post(`/users/${path}`, values);
    tokenStore.set(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const value = useMemo(() => ({ user, ready, authenticate, logout }), [user, ready, authenticate, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
