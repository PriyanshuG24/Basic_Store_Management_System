import React, { createContext, useEffect, useMemo, useReducer } from "react";
import { authReducer, initialAuthState } from "./auth.reducer";
import type { AuthState, LoginPayload } from "./auth.types";
import { apiMe } from "../api/auth.api";

type AuthContextValue = AuthState & {
    login: (payload: LoginPayload) => void;
    logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(authReducer, initialAuthState);
    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        if (!token) {
            dispatch({ type: "RESTORE_FAIL" });
            return;
        }

        (async () => {
            dispatch({ type: "RESTORE_START" });
            try {
                const user = await apiMe();
                dispatch({ type: "RESTORE_SUCCESS", payload: { token, user } });
            } catch {
                localStorage.removeItem("accessToken");
                dispatch({ type: "RESTORE_FAIL" });
            }
        })();
    }, []);

    const login = (payload: LoginPayload) => {
        localStorage.setItem("accessToken", payload.accessToken);
        dispatch({ type: "LOGIN_SUCCESS", payload });
    };

    const logout = () => {
        localStorage.removeItem("accessToken");
        dispatch({ type: "LOGOUT" });
    };

    const value = useMemo(() => ({ ...state, login, logout }), [state]);

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}
