import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../auth/useAuth";
import { apiLogin } from "../api/auth.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, Lock } from "lucide-react";

export default function Login() {
    const navigate = useNavigate();
    const { login, user } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    useEffect(() => {
        if (!user) return;

        if (user.role === "admin")
            navigate("/admin/dashboard", { replace: true });
        else if (user.role === "store_owner")
            navigate("/store/dashboard", { replace: true });
        else navigate("/user/stores", { replace: true });
    }, [user, navigate]);

    const canSubmit = useMemo(() => {
        return email.trim().length > 0 && password.length > 0 && !isSubmitting;
    }, [email, password, isSubmitting]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;

        setIsSubmitting(true);
        setError("");

        try {
            const response = await apiLogin({ email: email.trim(), password });
            login(response.data);
            toast.success("Welcome back!");
        } catch (err: any) {
            const msg = err?.response?.data?.error?.message || "Try again.";
            setError(msg);
            toast.error("Login failed", { description: msg });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen">
            <Card className="w-full max-w-md border bg-white shadow-sm">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-semibold tracking-tight">
                        Sign in
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Enter your credentials to continue.
                    </p>
                </CardHeader>

                <CardContent className="space-y-4">
                    {error ? (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    ) : null}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (error) setError("");
                                    }}
                                    className="pl-9"
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (error) setError("");
                                    }}
                                    className="pl-9"
                                    autoComplete="current-password"
                                    required
                                />
                            </div>
                        </div>

                        <Button className="w-full" disabled={!canSubmit}>
                            {isSubmitting ? "Logging in..." : "Login"}
                        </Button>
                    </form>

                    <p className="text-xs text-muted-foreground text-center">
                        Don't have an account?{" "}
                        <Button
                            variant="link"
                            className="p-0 h-auto font-normal"
                            onClick={() => navigate("/register")}
                        >
                            Create account
                        </Button>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
