import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { Button } from "@/components/ui/button";
import { LogOut, UserRound } from "lucide-react";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur">
            <div className="mx-auto max-w-7xl px-4 py-4">
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => navigate(user ? "/" : "/login")}
                        className="flex items-center gap-2"
                    >
                        <div className="h-9 w-9 rounded-xl border bg-white shadow-sm grid place-items-center">
                            <span className="text-sm font-semibold">SR</span>
                        </div>
                        <div className="leading-tight text-left">
                            <p className="text-sm font-semibold tracking-tight">
                                Store Hub
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Rate • Review • Improve
                            </p>
                        </div>
                    </button>
                    <div className="flex items-center gap-2">
                        {!user ? (
                            <Button onClick={() => navigate("/login")}>
                                Login
                            </Button>
                        ) : (
                            <>
                                <span className="hidden md:inline text-sm text-muted-foreground mr-2">
                                    Hi,{" "}
                                    <span className="font-medium text-foreground">
                                        {user.username}
                                    </span>
                                </span>

                                <Button
                                    variant="outline"
                                    onClick={() => navigate("/profile")}
                                    className="gap-2"
                                >
                                    <UserRound className="h-4 w-4" />
                                    Profile
                                </Button>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleLogout}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    aria-label="Logout"
                                    title="Logout"
                                >
                                    <LogOut className="h-5 w-5" />
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
