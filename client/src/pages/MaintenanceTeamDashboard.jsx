import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  Wrench,
  UserCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  User,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  FileText,
  SlidersHorizontal,
  FileImage,
  ExternalLink,
} from 'lucide-react';
import { requestAPI, technicianAPI } from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import RequestDetailModal from '../components/RequestDetailModal';

const CATEGORIES = [
  'All',
  'Electrical',
  'Plumbing',
  'Internet / Wi-Fi',
  'Cleaning',
  'Furniture',
  'Air Conditioning',
  'Water Supply',
  'Security',
  'Other',
];

const STATUSES = ['All', 'Pending', 'Assigned', 'In Progress', 'Completed', 'Rejected'];

const MaintenanceTeamDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Modals state
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [targetRequestForAssign, setTargetRequestForAssign] = useState(null);
  const [selectedTechId, setSelectedTechId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [targetRequestForStatus, setTargetRequestForStatus] = useState(null);
  const [newStatus, setNewStatus] = useState('In Progress');
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [successToast, setSuccessToast] = useState('');

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter !== 'All') params.priority = priorityFilter;

      const [reqRes, techRes] = await Promise.all([
        requestAPI.getAllRequests(params),
        technicianAPI.getAll(),
      ]);

      if (reqRes.data.success) {
        setRequests(reqRes.data.requests || []);
      }
      if (techRes.data.success) {
        setTechnicians(techRes.data.technicians || []);
      }
    } catch (err) {
      console.error('Error fetching team console data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [categoryFilter, statusFilter, priorityFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTeamData();
  };

  // Assign Technician Handlers
  const openAssignModal = (request) => {
    setTargetRequestForAssign(request);
    setSelectedTechId(request.assignedTechnician?._id || '');
    setAssignModalOpen(true);
  };

  const handleConfirmAssign = async () => {
    if (!targetRequestForAssign || !selectedTechId) return;

    try {
      setAssigning(true);
      const res = await requestAPI.assignTechnician(targetRequestForAssign._id, {
        technicianId: selectedTechId,
      });

      if (res.data.success) {
        setSuccessToast(
          `Technician assigned successfully! Resident notified via in-app and email.`
        );
        setTimeout(() => setSuccessToast(''), 4000);
        setAssignModalOpen(false);
        fetchTeamData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign technician');
    } finally {
      setAssigning(false);
    }
  };

  // Update Status Handlers
  const openStatusModal = (request) => {
    setTargetRequestForStatus(request);
    setNewStatus(request.status);
    setStatusNote('');
    setStatusModalOpen(true);
  };

  const handleConfirmStatus = async () => {
    if (!targetRequestForStatus) return;

    try {
      setUpdatingStatus(true);
      const res = await requestAPI.updateStatus(targetRequestForStatus._id, {
        status: newStatus,
        note: statusNote || undefined,
      });

      if (res.data.success) {
        setSuccessToast(`Request status updated to ${newStatus}. Resident informed.`);
        setTimeout(() => setSuccessToast(''), 4000);
        setStatusModalOpen(false);
        fetchTeamData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Toast Alert */}
      {successToast && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast('')} className="text-emerald-500 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Maintenance Team & Manager Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Centralized Dispatch & Workflow Command
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review incoming maintenance complaints, dispatch specialist technicians, and manage resolution lifecycles.
          </p>
        </div>

        <button
          onClick={fetchTeamData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Technician Roster Quick View */}
      <div className="bg-slate-100/70 dark:bg-slate-900/60 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Wrench className="w-3.5 h-3.5 text-indigo-500" />
            Available Technicians Roster ({technicians.length})
          </h2>
          <span className="text-[11px] text-slate-400">Ready for assignment</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {technicians.map((t) => (
            <div
              key={t._id}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-xs shadow-xs"
            >
              <p className="font-bold text-slate-900 dark:text-white truncate">{t.name}</p>
              <p className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold truncate">
                {t.specialization}
              </p>
              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {t.availability}
                </span>
                <span>{t.activeTickets || 0} active</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search across all complaints, tenant name, room number, or Request ID..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
          >
            Search
          </button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="font-bold text-slate-400 flex items-center gap-1.5 uppercase text-[11px] tracking-wider">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filter Queue:
          </span>

          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="All">All</option>
              <option value="Emergency">Emergency</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {(statusFilter !== 'All' || categoryFilter !== 'All' || priorityFilter !== 'All' || search) && (
            <button
              onClick={() => {
                setStatusFilter('All');
                setCategoryFilter('All');
                setPriorityFilter('All');
                setSearch('');
              }}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold ml-auto text-[11px]"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Requests Management Table */}
      {loading ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-400">Loading maintenance queue...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No maintenance tickets in this view
          </h3>
          <p className="text-xs text-slate-400 mt-1">All complaints are either cleared or filtered out.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-slate-400 uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-4">Ticket ID</th>
                  <th className="py-3.5 px-3">Reporter & Location</th>
                  <th className="py-3.5 px-3">Issue Title</th>
                  <th className="py-3.5 px-3">Category</th>
                  <th className="py-3.5 px-3">Priority</th>
                  <th className="py-3.5 px-3">Assigned Specialist</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 px-4 text-right">Team Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {requests.map((req) => (
                  <tr
                    key={req._id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                    onClick={() => setSelectedRequest(req)}
                  >
                    <td className="py-4 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {req.requestId}
                    </td>

                    <td className="py-4 px-3 max-w-[180px]">
                      <p className="font-bold text-slate-900 dark:text-white truncate">
                        {req.user?.name || 'Resident'}
                      </p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {req.location}
                      </p>
                    </td>

                    <td className="py-4 px-3 max-w-xs">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {req.title}
                      </p>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{req.description}</p>
                    </td>

                    <td className="py-4 px-3">
                      <span className="inline-block text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {req.category}
                      </span>
                    </td>

                    <td className="py-4 px-3">
                      <PriorityBadge priority={req.priority} />
                    </td>

                    <td className="py-4 px-3">
                      {req.assignedTechnician ? (
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                            <Wrench className="w-3 h-3 text-blue-500" />
                            {req.assignedTechnician.name}
                          </p>
                          <span className="text-[10px] text-blue-600 dark:text-blue-400">
                            {req.assignedTechnician.specialization}
                          </span>
                        </div>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-400 font-semibold text-[11px] flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Unassigned
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-3">
                      <StatusBadge status={req.status} />
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {/* Assign / Reassign Button */}
                        <button
                          onClick={() => openAssignModal(req)}
                          className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition-colors"
                          title="Assign technician"
                        >
                          {req.assignedTechnician ? 'Reassign' : 'Assign'}
                        </button>

                        {/* Status Update Button */}
                        <button
                          onClick={() => openStatusModal(req)}
                          className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors"
                          title="Update status"
                        >
                          Status
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Assign Technician */}
      {assignModalOpen && targetRequestForAssign && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div>
              <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                {targetRequestForAssign.requestId}
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                Assign Specialist Technician
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Target Category: <strong>{targetRequestForAssign.category}</strong>
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Select Technician
              </label>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {technicians.map((t) => {
                  const isMatch = t.specialization === targetRequestForAssign.category;
                  const isSelected = selectedTechId === t._id;
                  return (
                    <div
                      key={t._id}
                      onClick={() => setSelectedTechId(t._id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 ring-2 ring-blue-500/20'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900 dark:text-white">
                            {t.name}
                          </span>
                          {isMatch && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              Matched Specialist
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {t.activeTickets || 0} tickets
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                        <span>{t.specialization}</span>
                        <span>{t.phone}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAssign}
                disabled={assigning || !selectedTechId}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-colors"
              >
                {assigning ? 'Dispatching...' : 'Confirm Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Update Status */}
      {statusModalOpen && targetRequestForStatus && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div>
              <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {targetRequestForStatus.requestId}
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                Update Ticket Lifecycle Status
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Current: <StatusBadge status={targetRequestForStatus.status} />
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  New Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Optional Maintenance Note / Update
                </label>
                <textarea
                  rows={3}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="e.g. Replacement valve installed; tested pressure and no leaks observed."
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setStatusModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmStatus}
                disabled={updatingStatus}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-colors"
              >
                {updatingStatus ? 'Updating...' : 'Apply Status Update'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Modal on Row Click */}
      <RequestDetailModal
        request={selectedRequest}
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onRefresh={() => fetchTeamData()}
      />
    </div>
  );
};

export default MaintenanceTeamDashboard;
