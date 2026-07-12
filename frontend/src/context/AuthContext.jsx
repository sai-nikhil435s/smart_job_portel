import { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const username = localStorage.getItem("username");
    const role = localStorage.getItem("role");
    return username ? { username, role } : null;
  });

  const login = useCallback(async (username, password) => {
    const { data } = await api.post("/auth/login/", { username, password });
    localStorage.setItem("access_token", data.access);
    localStorage.setItem("refresh_token", data.refresh);
    localStorage.setItem("username", username);
    localStorage.setItem("role", data.role ?? "candidate");
    setUser({ username, role: data.role });
    return data;
  }, []);

  const register = useCallback(async ({ username, email, password, role, resumeFile }) => {
    // 1. Create the account
    await api.post("/auth/register/", { username, email, password, role });

    // 2. Log them in immediately so we have a token to upload the resume with
    const loginData = await login(username, password);

    // 3. If they're a candidate and provided a resume, attach it to their profile now
    if (role === "candidate" && resumeFile) {
      const payload = new FormData();
      payload.append("resume", resumeFile);
      await api.patch("/profiles/candidate/me/", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }

    return loginData;
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}