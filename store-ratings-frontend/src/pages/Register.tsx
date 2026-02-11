import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { apiRegister } from "@/api/auth.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, Lock, User } from "lucide-react";

export default function Register() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [address, setAddress] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const canSubmit =
        username.trim() &&
        email.trim() &&
        password.length >= 8 &&
        address.trim() &&
        !isSubmitting;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;

        setIsSubmitting(true);
        setError("");

        try {
            await apiRegister({
                username: username.trim(),
                email: email.trim(),
                password,
                address: address.trim(),
            });

            toast.success("Registration successful! Please login.");
            navigate("/login");
        } catch (err: any) {
            const msg =
                err?.response?.data?.error?.message ||
                "Registration failed. Try again.";
            setError(msg);
            toast.error("Registration failed", { description: msg });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen">
            <Card className="w-full max-w-md border bg-white shadow-sm">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-semibold tracking-tight">
                        Create Account
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Enter your details to register.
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
                            <Label htmlFor="username">Username</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="username"
                                    type="text"
                                    placeholder="Choose a username"
                                    value={username}
                                    onChange={(e) => {
                                        setUsername(e.target.value);
                                        if (error) setError("");
                                    }}
                                    className="pl-9"
                                    autoComplete="username"
                                    required
                                />
                            </div>
                        </div>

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
                                    placeholder="•••••••••"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (error) setError("");
                                    }}
                                    className="pl-9"
                                    autoComplete="new-password"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="address"
                                    type="text"
                                    placeholder="Enter your full address"
                                    value={address}
                                    onChange={(e) => {
                                        setAddress(e.target.value);
                                        if (error) setError("");
                                    }}
                                    className="pl-9"
                                    autoComplete="street-address"
                                    required
                                />
                            </div>
                        </div>

                        <Button className="w-full" disabled={!canSubmit}>
                            {isSubmitting
                                ? "Creating account..."
                                : "Create Account"}
                        </Button>
                    </form>

                    <p className="text-xs text-muted-foreground text-center">
                        Already have an account?{" "}
                        <Button
                            variant="link"
                            className="p-0 h-auto font-normal"
                            onClick={() => navigate("/login")}
                        >
                            Sign in
                        </Button>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
