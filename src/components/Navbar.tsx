import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shield,
  ShieldCheck,
  Menu,
  X,
  Bookmark,
  LogOut,
  Loader2,
} from "lucide-react";

import { useApp } from "@/context/AppContext";
import { useAuth } from "@/firebase/AuthContext";
import LiveSearchDropdown from "./LiveSearchDropdown";

import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar = () => {
  const { parentMode, setParentMode, watchlist } = useApp();
  const { user, logout, loading } = useAuth();

  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const displayName =
    user?.displayName?.trim() || user?.email?.split("@")[0] || "Account";

  const handleLogout = async () => {
    try {
      setSigningOut(true);
      await logout();
      navigate("/auth");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/85 backdrop-blur-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="text-xl font-bold text-white">
            🍿 KidsFlix
          </Link>

          <div className="hidden flex-1 max-w-2xl md:block">
            <LiveSearchDropdown />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/watchlist"
                  className="relative rounded-full p-2 transition hover:bg-slate-800"
                >
                  <Bookmark className="h-5 w-5 text-white" />
                  {watchlist.length > 0 ? (
                    <span className="absolute -top-1 -right-1 rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                      {watchlist.length}
                    </span>
                  ) : null}
                </Link>
              </TooltipTrigger>
              <TooltipContent>Watchlist</TooltipContent>
            </Tooltip>

            <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-2 md:flex">
              {parentMode ? (
                <ShieldCheck className="text-green-400" size={16} />
              ) : (
                <Shield className="text-slate-400" size={16} />
              )}
              <Switch checked={parentMode} onCheckedChange={setParentMode} />
            </div>

            {loading ? (
              <Button
                variant="ghost"
                className="hidden text-slate-300 hover:bg-slate-800 hover:text-white sm:inline-flex"
                disabled
              >
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading
              </Button>
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="hidden text-white hover:bg-slate-800 sm:inline-flex"
                  >
                    {displayName}
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => navigate("/watchlist")}>
                    Watchlist
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={handleLogout}
                    disabled={signingOut}
                  >
                    {signingOut ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing out...
                      </>
                    ) : (
                      <>
                        <LogOut size={16} className="mr-2" /> Logout
                      </>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/auth" className="hidden sm:inline-flex">
                <Button>Login</Button>
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen((value) => !value)}
              className="rounded-full p-2 text-white transition hover:bg-slate-800 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <div className="mt-3 space-y-3 md:hidden">
            <LiveSearchDropdown />

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-800 px-3 py-2">
                {parentMode ? (
                  <ShieldCheck className="text-green-400" size={16} />
                ) : (
                  <Shield className="text-slate-400" size={16} />
                )}
                <span className="text-sm text-slate-300">Parent Mode</span>
                <Switch checked={parentMode} onCheckedChange={setParentMode} />
              </div>

              {loading ? (
                <Button variant="ghost" disabled className="ml-auto">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading
                </Button>
              ) : user ? (
                <Button
                  variant="secondary"
                  className="ml-auto"
                  onClick={handleLogout}
                  disabled={signingOut}
                >
                  {signingOut ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing out...
                    </>
                  ) : (
                    <>
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </>
                  )}
                </Button>
              ) : (
                <Link to="/auth" className="ml-auto">
                  <Button>Login</Button>
                </Link>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </nav>
  );
};

export default Navbar;