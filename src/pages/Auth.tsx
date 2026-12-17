import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/firebase/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, Lock, User, Loader2, AlertCircle, ArrowLeft } from "lucide-react";

export default function AuthPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const { user, signup, login, loginWithGoogle, available, error: authError, clearError } = useAuth();

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const returnPath = from?.startsWith("/") && !from.startsWith("//") ? from : "/";
  useEffect(() => {
    if (user) navigate(returnPath, { replace: true });
  }, [user, navigate, returnPath]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError("");
    clearError();

    if (!email || !password) {
      setLocalError("Please fill in all fields.");
      return;
    }

    if (isSignup) {
      if (!displayName) {
        setLocalError("Please enter your name.");
        return;
      }
      if (password !== confirmPassword) {
        setLocalError("Passwords do not match.");
        return;
      }
      if (password.length < 6) {
        setLocalError("Password must be at least 6 characters.");
        return;
      }
    }

    try {
      setSubmitting(true);

      if (isSignup) {
        await signup(email, password, displayName);
      } else {
        await login(email, password);
      }

    } catch (err: any) {
      setLocalError(err.message || "An error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLocalError("");
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || authError || (!available ? "Sign-in is unavailable until Firebase is configured." : "");

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <Card className="w-full max-w-md border-slate-700 bg-slate-800/60 backdrop-blur">
        <CardHeader className="space-y-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="mb-2 flex items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <span className="text-xl font-bold text-white">📺</span>
            </div>
          </div>

          <CardTitle className="text-2xl text-white">
            {isSignup ? "Create Account" : "Sign In"}
          </CardTitle>
          <CardDescription className="text-slate-400">
            {isSignup
              ? "Join KidsFlix to save your favorite movies."
              : "Welcome back to KidsFlix."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {displayError ? (
            <Alert className="mb-4 border-red-500/50 bg-red-500/10">
              <AlertCircle className="h-4 w-4 text-red-500" />
              <AlertDescription className="text-red-400">
                {displayError}
              </AlertDescription>
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup ? (
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    type="text"
                    placeholder="John Doe"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="border-slate-600 bg-slate-700 pl-10 text-white placeholder-slate-500"
                    disabled={submitting || !available}
                  />
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-slate-600 bg-slate-700 pl-10 text-white placeholder-slate-500"
                  disabled={submitting || !available}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-slate-600 bg-slate-700 pl-10 text-white placeholder-slate-500"
                  disabled={submitting || !available}
                />
              </div>
            </div>

            {isSignup ? (
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="border-slate-600 bg-slate-700 pl-10 text-white placeholder-slate-500"
                    disabled={submitting || !available}
                  />
                </div>
              </div>
            ) : null}

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 py-2 font-semibold text-white hover:from-blue-700 hover:to-purple-700"
              disabled={submitting || !available}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isSignup ? "Creating Account..." : "Signing In..."}
                </>
              ) : isSignup ? (
                "Create Account"
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <Button
            type="button"
            variant="outline"
            className="mt-4 w-full border-slate-600 bg-slate-700 text-white"
            onClick={handleGoogleLogin}
            disabled={submitting || !available}
          >
            Continue with Google
          </Button>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-400">
              {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                onClick={() => {
                  setIsSignup((value) => !value);
                  setLocalError("");
                  clearError();
                }}
                className="font-semibold text-blue-400 transition-colors hover:text-blue-300"
                disabled={submitting || !available}
              >
                {isSignup ? "Sign In" : "Sign Up"}
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}