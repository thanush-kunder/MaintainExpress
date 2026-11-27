import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Wrench,
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Compass,
  User,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
  Building,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationsDropdown from './NotificationsDropdown';

const Navbar = () => {
  const { user, isManager, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = () => {
    setMenuOpen(false);
    setMobileNavOpen(false);
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
      isActive
        ? 'text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/40 font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
      isActive
        ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 font-semibold'
        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
            <Wrench className="w-5 h-5 transition-transform group-hover:rotate-12" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              Maintain<span className="text-blue-600 dark:text-blue-400">Xpress</span>
            </span>
            <span className="text-[10px] font-medium block uppercase tracking-wider text-slate-400 dark:text-slate-500 -mt-1">
              Workflow Platform
            </span>
          </div>
        </Link>

        {/* Desktop Primary Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/raise-issue" className={navLinkClass}>
            <PlusCircle className="w-4 h-4" />
            <span>Raise an Issue</span>
          </NavLink>
          <NavLink to="/requests" className={navLinkClass}>
            <ClipboardList className="w-4 h-4" />
            <span>My Requests</span>
          </NavLink>
          <NavLink to="/track" className={navLinkClass}>
            <Compass className="w-4 h-4" />
            <span>Track Requests</span>
          </NavLink>
          {isManager && (
            <NavLink to="/maintenance-team" className={navLinkClass}>
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              <span className="text-indigo-600 dark:text-indigo-400 font-medium">Team Console</span>
            </NavLink>
          )}
        </nav>

        {/* Top-Right Organized Navigation & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* 7. Dark/Light Mode Quick Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>

          {/* 5. In-App Notifications Dropdown */}
          <NotificationsDropdown />

          {/* User Profile & Full Navigation Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              aria-label="User navigation menu"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block text-left pr-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-white max-w-[120px] truncate">
                  {user?.name}
                </div>
                <div className="text-[10px] text-slate-400 capitalize -mt-0.5">
                  {user?.role}
                </div>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu Panel (Contains all 8 required items) */}
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* User Info Header */}
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs text-slate-400 dark:text-slate-500">Signed in as</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user?.name}</p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{user?.propertyName || 'Building'}</span>
                  </div>
                </div>

                {/* Navigation Items (1-6) */}
                <div className="py-1">
                  {/* 1. Dashboard */}
                  <Link
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-slate-500" />
                    <span>Dashboard</span>
                  </Link>

                  {/* 2. Raise an Issue */}
                  <Link
                    to="/raise-issue"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <PlusCircle className="w-4 h-4 text-blue-500" />
                    <span>Raise an Issue</span>
                  </Link>

                  {/* 3. My Requests */}
                  <Link
                    to="/requests"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ClipboardList className="w-4 h-4 text-emerald-500" />
                    <span>My Requests</span>
                  </Link>

                  {/* 4. Track Requests */}
                  <Link
                    to="/track"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Compass className="w-4 h-4 text-amber-500" />
                    <span>Track Requests</span>
                  </Link>

                  {/* Manager Command Center */}
                  {isManager && (
                    <Link
                      to="/maintenance-team"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Maintenance Team Console</span>
                    </Link>
                  )}

                  {/* 6. Profile / Account Settings */}
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-500" />
                    <span>Profile / Account Settings</span>
                  </Link>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 my-1"></div>

                {/* 7. Dark Mode / Light Mode Toggle inside dropdown */}
                <button
                  onClick={() => {
                    toggleTheme();
                  }}
                  className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-500" />}
                    <span>Theme: {isDark ? 'Dark Mode' : 'Light Mode'}</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                    Toggle
                  </span>
                </button>

                <div className="border-t border-slate-100 dark:border-slate-800 my-1"></div>

                {/* 8. Sign Out */}
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open mobile menu"
          >
            {mobileNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileNavOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-2 pb-5 space-y-1">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 mb-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>

          <NavLink to="/" end onClick={() => setMobileNavOpen(false)} className={mobileLinkClass}>
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/raise-issue" onClick={() => setMobileNavOpen(false)} className={mobileLinkClass}>
            <PlusCircle className="w-4 h-4" />
            <span>Raise an Issue</span>
          </NavLink>
          <NavLink to="/requests" onClick={() => setMobileNavOpen(false)} className={mobileLinkClass}>
            <ClipboardList className="w-4 h-4" />
            <span>My Requests</span>
          </NavLink>
          <NavLink to="/track" onClick={() => setMobileNavOpen(false)} className={mobileLinkClass}>
            <Compass className="w-4 h-4" />
            <span>Track Requests</span>
          </NavLink>
          {isManager && (
            <NavLink to="/maintenance-team" onClick={() => setMobileNavOpen(false)} className={mobileLinkClass}>
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              <span>Team Console</span>
            </NavLink>
          )}
          <NavLink to="/profile" onClick={() => setMobileNavOpen(false)} className={mobileLinkClass}>
            <User className="w-4 h-4" />
            <span>Profile Settings</span>
          </NavLink>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 py-2"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              <span>{isDark ? 'Switch to Light' : 'Switch to Dark'}</span>
            </button>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400 py-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
