import React, { useState } from 'react';
import {
  X,
  Calendar,
  MapPin,
  User,
  Phone,
  Mail,
  Building,
  Wrench,
  Send,
  MessageSquare,
  Clock,
  Shield,
  FileImage,
  ExternalLink,
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from './StatusBadge';
import ProgressTracker from './ProgressTracker';
import { requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RequestDetailModal = ({ request, isOpen, onClose, onRefresh }) => {
  const { user, isManager } = useAuth();
  const [remarkText, setRemarkText] = useState('');
  const [submittingRemark, setSubmittingRemark] = useState(false);
  const [remarks, setRemarks] = useState(request?.remarks || []);
  const [statusNote, setStatusNote] = useState('');
  const [newStatus, setNewStatus] = useState(request?.status || 'Pending');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  if (!isOpen || !request) return null;

  const handleAddRemark = async (e) => {
    e.preventDefault();
    if (!remarkText.trim()) return;

    try {
      setSubmittingRemark(true);
      const res = await requestAPI.addRemark(request._id, { text: remarkText });
      setRemarks(res.data.remarks);
      setRemarkText('');
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add remark');
    } finally {
      setSubmittingRemark(false);
    }
  };

  const handleStatusChange = async () => {
    try {
      setUpdatingStatus(true);
      await requestAPI.updateStatus(request._id, {
        status: newStatus,
        note: statusNote || undefined,
      });
      setActionSuccessMsg(`Status updated to ${newStatus}`);
      setTimeout(() => setActionSuccessMsg(''), 3500);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const imageSrc = request.imageUrl
    ? request.imageUrl.startsWith('http')
      ? request.imageUrl
      : `${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000'}${request.imageUrl}`
    : null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 bg-slate-50/60 dark:bg-slate-950/40">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-900">
                {request.requestId}
              </span>
              <StatusBadge status={request.status} />
              <PriorityBadge priority={request.priority} />
              <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                {request.category}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1.5">
              {request.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {actionSuccessMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-xl text-xs font-medium flex items-center justify-between">
              <span>{actionSuccessMsg}</span>
            </div>
          )}

          {/* Progress Tracker Card */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Workflow Lifecycle Status
            </h3>
            <ProgressTracker request={request} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left 2 Cols: Details, Photos, Remarks */}
            <div className="md:col-span-2 space-y-5">
              {/* Description */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Issue Description
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed whitespace-pre-line">
                  {request.description}
                </p>
              </div>

              {/* Uploaded Photograph */}
              {imageSrc && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                    <FileImage className="w-4 h-4 text-slate-400" />
                    Attached Photo of Issue
                  </h3>
                  <div className="relative group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black/5 max-h-72 flex items-center justify-center">
                    <img
                      src={imageSrc}
                      alt="Maintenance Issue"
                      className="object-contain max-h-72 w-full transition-transform group-hover:scale-105 duration-200"
                    />
                    <a
                      href={imageSrc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-2 right-2 px-3 py-1 bg-black/70 hover:bg-black text-white text-xs rounded-lg flex items-center gap-1 font-medium transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View Full Size
                    </a>
                  </div>
                </div>
              )}

              {/* Remarks / Activity Log */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-slate-400" />
                  Communication & Maintenance Remarks ({remarks.length})
                </h3>

                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {remarks.length === 0 ? (
                    <p className="text-xs text-slate-400 italic p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      No remarks recorded yet.
                    </p>
                  ) : (
                    remarks.map((r, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
                      >
                        <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                          <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                            {r.role === 'manager' && <Shield className="w-3 h-3 text-indigo-500" />}
                            {r.addedBy}
                          </span>
                          <span>
                            {new Date(r.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{r.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Remark Form */}
                <form onSubmit={handleAddRemark} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={remarkText}
                    onChange={(e) => setRemarkText(e.target.value)}
                    placeholder="Add an update note or remark..."
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={submittingRemark || !remarkText.trim()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right 1 Col: Location, Reporter, Technician */}
            <div className="space-y-5">
              {/* Location & Reported Info */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Location & Contact
                </h3>

                <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white block">
                      {request.location}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {request.user?.propertyName || 'Main Property'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <User className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white block">
                      {request.user?.name || 'Resident'}
                    </span>
                    <span className="text-[11px] text-slate-400 capitalize">
                      {request.user?.role || 'Resident'}
                    </span>
                  </div>
                </div>

                {request.user?.phone && (
                  <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span>{request.user.phone}</span>
                  </div>
                )}

                {request.user?.email && (
                  <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{request.user.email}</span>
                  </div>
                )}

                <div className="flex items-center gap-2.5 text-xs text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>
                    Submitted on{' '}
                    {new Date(request.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              {/* Assigned Technician Card */}
              <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300 mb-2.5 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  Assigned Technician
                </h3>

                {request.assignedTechnician ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {request.assignedTechnician.name}
                      </span>
                      <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/60 px-2 py-0.5 rounded-full">
                        {request.assignedTechnician.specialization}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {request.assignedTechnician.phone}
                    </p>
                    {request.assignedAt && (
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Assigned on {new Date(request.assignedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    Not assigned yet. The maintenance manager will assign a specialist.
                  </p>
                )}
              </div>

              {/* Manager Status Update Controls */}
              {isManager && (
                <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900/50 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-indigo-600" />
                    Manager Quick Action
                  </h3>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      Update Request Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Assigned">Assigned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <input
                      type="text"
                      placeholder="Optional update note for resident..."
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <button
                    onClick={handleStatusChange}
                    disabled={updatingStatus || newStatus === request.status}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    {updatingStatus ? 'Saving...' : 'Apply Status Change'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50/50 dark:bg-slate-950/30">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequestDetailModal;
