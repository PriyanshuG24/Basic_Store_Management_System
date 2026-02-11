import type { AuthState, LoginPayload } from "./auth.types";

type Action =
    | { type: "RESTORE_START" }
    | { type: "RESTORE_SUCCESS"; payload: { token: string; user: any } }
    | { type: "RESTORE_FAIL" }
    | { type: "LOGIN_SUCCESS"; payload: LoginPayload }
    | { type: "LOGOUT" };

export const initialAuthState: AuthState = {
    token: localStorage.getItem("accessToken"),
    user: null,
    isLoading: true,
};

export function authReducer(state: AuthState, action: Action): AuthState {
    switch (action.type) {
        case "RESTORE_START":
            return { ...state, isLoading: true };

        case "RESTORE_SUCCESS":
            return {
                token: action.payload.token,
                user: action.payload.user,
                isLoading: false,
            };

        case "RESTORE_FAIL":
            return { token: null, user: null, isLoading: false };

        case "LOGIN_SUCCESS":
            return {
                token: action.payload.accessToken,
                user: action.payload.user,
                isLoading: false,
            };

        case "LOGOUT":
            return { token: null, user: null, isLoading: false };

        default:
            return state;
    }
}
