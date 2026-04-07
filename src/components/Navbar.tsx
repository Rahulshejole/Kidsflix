import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, ShieldCheck, Menu, X, Bookmark, LogOut, User } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getWatchlist } from "@/lib/utils";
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
  const { parentMode, setParentMode } = useApp();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [watchlistCount, setWatchlistCount] = useState(0);

  // Update watchlist count
  useEffect(() => {
    setWatchlistCount(getWatchlist().length);

    // Listen for watchlist changes
    const handleStorageChange = () => {
      setWatchlistCount(getWatchlist().length);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/auth");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-slate-800 shadow-lg">
      <div className="container mx-auto px-4 py-3">
        {/* Desktop Layout */}
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 hover:opacity-80 transition-opacity">
            <span className="text-2xl font-black bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
              🍿 KidsFlix
            </span>
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:block flex-1 max-w-lg">
            <LiveSearchDropdown />
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {/* Watchlist Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/watchlist"
                  className="relative p-2 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <Bookmark className="h-5 w-5 text-slate-300 hover:text-blue-400 transition-colors" />
                  {watchlistCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {watchlistCount > 9 ? "9+" : watchlistCount}
                    </span>
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                {watchlistCount > 0
                  ? `${watchlistCount} movie${watchlistCount !== 1 ? "s" : ""} in watchlist`
                  : "Empty watchlist"}
              </TooltipContent>
            </Tooltip>

            {/* Parent Mode Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-2">
                  {parentMode ? (
                    <ShieldCheck className="h-4 w-4 text-green-400" />
                  ) : (
                    <Shield className="h-4 w-4 text-slate-400" />
                  )}
                  <span className="hidden sm:inline text-xs font-semibold text-slate-300">
                    Parent
                  </span>
                  <Switch
                    checked={parentMode}
                    onCheckedChange={setParentMode}
                    className="scale-90"
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {parentMode
                  ? "Parent Mode: Showing safe, educational content only"
                  : "Enable Parent Mode for curated safe content"}
              </TooltipContent>
            </Tooltip>

            {/* User Menu or Auth Button */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-10 w-10 rounded-lg p-0 bg-slate-800 hover:bg-slate-700"
                  >
                    <div className="w-full h-full flex items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold">
                      {user.displayName?.charAt(0) || user.email?.charAt(0) || "U"}
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-slate-800 border-slate-700">
                  <div className="px-2 py-1.5 text-sm">
                    <p className="font-semibold text-white">{user.displayName}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem
                    onClick={() => navigate("/account")}
                    className="text-slate-300 hover:text-white hover:bg-slate-700"
                  >
                    <User className="mr-2 h-4 w-4" />
                    Account Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-red-400 hover:text-red-300 hover:bg-slate-700"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/auth">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                  Sign In
                </Button>
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search & Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 space-y-3 animate-fade-in pb-3">
            <LiveSearchDropdown />
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
