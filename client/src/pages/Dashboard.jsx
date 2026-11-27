import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Compass,
  ArrowRight,
  Building,
  ShieldCheck,
  TrendingUp,
  Layers,
  Sparkles,
} from 'lucide-react';
import { requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import RequestDetailModal from '../components/RequestDetailModal';

const Dashboard = () => {
  const { user, isManager } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    assigned: 0,
    inProgress: 0,
    completed: 0,
    emergency: 0,
  });
  const [categoryStats, setCategoryStats] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await requestAPI.getStats();
      if (res.data.success) {
        setStats(res.data.stats || {});
        setCategoryStats(res.data.categoryStats || []);
        setRecentRequests(res.data.recentRequests || []);
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Context Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 p-6 sm:p-8 text-white shadow-xl shadow-blue-900/10">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/20 backdrop-blur-md text-white uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-amber-300" />
                {isManager ? 'Manager Command Console' : 'Resident Portal'}
              </span>
              <span className="text-xs text-blue-100 flex items-center gap-1">
                <Building className="w-3.5 h-3.5" />
                {user?.propertyName || 'Building Complex'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="mt-1 text-sm text-blue-100/90 max-w-xl">
              {isManager
                ? 'Oversee all incoming maintenance tickets, dispatch specialists, and inspect resolutions across the property.'
                : 'Report facility issues, monitor technician assignments, and track repair milestones in real-time.'}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              to="/raise-issue"
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-white text-blue-900 hover:bg-blue-50 shadow-md shadow-black/10 flex items-center gap-2 transition-all hover:scale-105"
            >
              <PlusCircle className="w-4 h-4 text-blue-600" />
              <span>Raise New Issue</span>
            </Link>
            {isManager && (
              <Link
                to="/maintenance-team"
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-indigo-500/40 hover:bg-indigo-500/60 text-white border border-white/20 backdrop-blur-sm flex items-center gap-2 transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Team Console</span>
              </Link>
            )}
          </div>
        </div>

        {/* Subtle decorative circles */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-white/5 pointer-events-none blur-2xl" />
      </div>

      {/* 4 Overview Cards Required by Section 4 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Requests */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Total Requests
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {loading ? '...' : stats.total}
            </span>
            <span className="text-xs text-slate-400 font-medium">tickets</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Logged across all categories</p>
        </div>

        {/* Pending Requests */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Pending Requests
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400">
              {loading ? '...' : stats.pending}
            </span>
            <span className="text-xs text-slate-400 font-medium">unassigned</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Awaiting review & dispatch</p>
        </div>

        {/* In Progress */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              In Progress
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {loading ? '...' : stats.inProgress + stats.assigned}
            </span>
            <span className="text-xs text-slate-400 font-medium">active</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Technicians actively repairing</p>
        </div>

        {/* Completed Requests */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Completed Requests
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {loading ? '...' : stats.completed}
            </span>
            <span className="text-xs text-slate-400 font-medium">resolved</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Repairs completed successfully</p>
        </div>
      </div>

      {/* Quick Actions Bar (Required by Section 4) */}
      <div className="bg-slate-100/70 dark:bg-slate-900/60 p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 px-1">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            to="/raise-issue"
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-500 dark:hover:border-blue-500 transition-all group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Raise New Issue</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Submit a repair complaint with photos</p>
            </div>
          </Link>

          <Link
            to="/requests"
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">View My Requests</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Review all your submitted tickets</p>
            </div>
          </Link>

          <Link
            to="/track"
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 hover:border-amber-500 dark:hover:border-amber-500 transition-all group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Track Maintenance Status</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Live 4-stage lifecycle timeline</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Main Grid: Recent Activity & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Recent Activity (Required by Section 4) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                Recent Maintenance Activity
              </h2>
              <p className="text-xs text-slate-400">Latest tickets raised and their real-time progression</p>
            </div>
            <Link
              to="/requests"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
              <ClipboardList className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No requests submitted yet</p>
              <p className="text-xs text-slate-400 mt-1">Submit your first maintenance complaint to get started.</p>
              <Link
                to="/raise-issue"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-blue-700 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Raise an Issue</span>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                    <th className="pb-3 pl-2">Request ID</th>
                    <th className="pb-3">Issue Title</th>
                    <th className="pb-3">Date Submitted</th>
                    <th className="pb-3">Priority</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 pr-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {recentRequests.map((req) => (
                    <tr
                      key={req._id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                      onClick={() => setSelectedRequest(req)}
                    >
                      <td className="py-3.5 pl-2 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {req.requestId}
                      </td>
                      <td className="py-3.5 max-w-[200px]">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {req.title}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">{req.location}</p>
                      </td>
                      <td className="py-3.5 text-slate-500 dark:text-slate-400">
                        {new Date(req.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5">
                        <PriorityBadge priority={req.priority} />
                      </td>
                      <td className="py-3.5">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="py-3.5 pr-2 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRequest(req);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right 1 Col: Category Distribution Chart & Summary */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                Category Distribution
              </h2>
            </div>
            <p className="text-xs text-slate-400 mb-5">Breakdown of reported issues by building system</p>

            <div className="space-y-3.5">
              {categoryStats.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-6 text-center">No categories to display yet.</p>
              ) : (
                categoryStats.map((cat) => {
                  const percentage = stats.total > 0 ? Math.round((cat.count / stats.total) * 100) : 0;
                  return (
                    <div key={cat._id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">{cat._id}</span>
                        <span className="text-slate-400">
                          {cat.count} ({percentage}%)
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Platform Status</span>
            <span className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Operational
            </span>
          </div>
        </div>
      </div>

      {/* Detailed Modal on Click */}
      <RequestDetailModal
        request={selectedRequest}
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onRefresh={() => fetchDashboardData()}
      />
    </div>
  );
};

export default Dashboard;
