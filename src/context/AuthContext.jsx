import { createContext, useState, useEffect, useCallback, useRef } from "react";
import { loginApi, fetchCurrentUserApi } from "../api/auth";
import * as signalR from "@microsoft/signalr";
import { toast } from "sonner";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connection, setConnection] = useState(null);
  const [contacts, setContacts] = useState([]);

  // Use refs to keep listeners fresh without re-registering
  const userRef = useRef(null);
  const contactsRef = useRef([]);
  const connectionRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
    contactsRef.current = contacts;
  }, [user, contacts]);

  // Initialize SignalR
  const setupSignalR = useCallback(async (token) => {
    // Stop any existing connection first to prevent duplicates
    if (connectionRef.current) {
      try {
        await connectionRef.current.stop();
      } catch (e) {}
      connectionRef.current = null;
    }

    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'https://localhost:7264';
    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${baseUrl}/chatHub`, {
        accessTokenFactory: () => token || localStorage.getItem("token")
      })
      .withAutomaticReconnect()
      .build();

    newConnection.on("ReceiveMessage", (arg1, arg2, arg3, arg4) => {
      let sId, content, time, sName;
      if (typeof arg1 === 'object' && arg1 !== null && arg1.senderId) {
        sId = arg1.senderId;
        content = arg1.content || arg1.messageContent;
        time = arg1.sentAt || arg1.timestamp;
        sName = arg1.senderName;
      } else {
        sId = arg1;
        content = arg2;
        time = arg3;
        sName = arg4;
      }
      console.log("[Global SignalR] ReceiveMessage triggered:", { sId, content, time, sName });
      // Logic for background message handling (e.g., updating badge counts or local state) can go here.
    });

    newConnection.onreconnecting((error) => {
      console.warn("[Global SignalR] Reconnecting...", error);
    });

    newConnection.onreconnected((connectionId) => {
      console.log("[Global SignalR] Reconnected. Connection ID:", connectionId);
    });

    newConnection.onclose((error) => {
      console.error("[Global SignalR] Connection closed:", error);
    });

    try {
      await newConnection.start();
      console.log("[Global SignalR] Connected successfully. Connection ID:", newConnection.connectionId);
      connectionRef.current = newConnection;
      setConnection(newConnection);
    } catch (err) {
      console.error("[Global SignalR] Connection Error: ", err);
    }
  }, []);

  const loadContacts = useCallback(async (currentUser) => {
    try {
      let resolvedContacts = [];
      if (currentUser?.role === "Teacher") {
        const { fetchMyStudentsApi } = await import("@/api/teacher");
        const students = await fetchMyStudentsApi();
        resolvedContacts = (students || []).map(s => ({
          id: s.id || s.Id || s.userId || s.UserId,
          name: s.fullName || s.name || s.userName || "Student"
        }));
      } else if (currentUser?.role === "Student") {
        const { fetchMyTeacherApi } = await import("@/api/users");
        const teacherProfile = await fetchMyTeacherApi().catch(() => null);
        if (teacherProfile) {
          resolvedContacts = [{
            id: teacherProfile.id || teacherProfile.Id,
            name: teacherProfile.name || teacherProfile.fullName || "Your Teacher"
          }];
        }
      }
      setContacts(resolvedContacts);
      contactsRef.current = resolvedContacts;
      return resolvedContacts;
    } catch (err) {
      console.error("Failed to pre-load contacts:", err);
      return [];
    }
  }, []);

  useEffect(() => {
    const normalizeRole = (role) => {
      if (!role) return null;
      const r = role.toUpperCase();
      if (r === "STUDENT") return "Student";
      if (r === "TEACHER") return "Teacher";
      if (r === "ADMIN") return "Admin";
      return role;
    };

    const initializeAuth = async () => {
      const token = localStorage.getItem("token");
      
      if (token) {
        try {
          const userData = await fetchCurrentUserApi();
          if (userData && userData.role) {
            userData.role = normalizeRole(userData.role);
          }
          const currentUser = {
            ...userData,
            id: userData.userId || userData.id
          };
          setUser(currentUser);
          userRef.current = currentUser;
          
          await loadContacts(currentUser);
          await setupSignalR(token);
        } catch (error) {
          console.error("Failed to fetch user profile", error);
        }
      }
      setLoading(false);
    };

    initializeAuth();

    return () => {
      if (connectionRef.current) connectionRef.current.stop();
    };
  }, [setupSignalR, loadContacts]);

  const login = async (email, password) => {
    const data = await loginApi({ email, password });

    if (!data.isSuccess) {
      throw new Error(data.message || "Login failed");
    }

    localStorage.setItem("token", data.token);

    const normalizeRole = (role) => {
      if (!role) return null;
      const r = role.toUpperCase();
      if (r === "STUDENT") return "Student";
      if (r === "TEACHER") return "Teacher";
      if (r === "ADMIN") return "Admin";
      return role;
    };

    const userData = {
      ...data,
      id: data.userId || data.id,
      role: normalizeRole(data.role)
    };

    setUser(userData);
    userRef.current = userData;
    await loadContacts(userData);
    await setupSignalR(data.token);

    return userData;
  };

  const logout = () => {
    if (connectionRef.current) connectionRef.current.stop();
    localStorage.removeItem("token");
    setUser(null);
    setConnection(null);
    setContacts([]);
    userRef.current = null;
    contactsRef.current = [];
    connectionRef.current = null;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, connection, contacts, loadContacts }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
