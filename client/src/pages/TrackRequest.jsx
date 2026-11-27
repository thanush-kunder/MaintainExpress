import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  Search,
  CheckCircle2,
  Clock,
  Wrench,
  AlertCircle,
  MapPin,
  Calendar,
  Send,
  MessageSquare,
  Shield,
  FileImage,
  ExternalLink,
  Phone,
  User,
} from 'lucide-react';
import { requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import ProgressTracker from '../components/ProgressTracker';

const TrackRequest = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const initialId = queryParams.get('id') || '';

  const [searchId, setSearchId] = useState(initialId);
  const [currentRequest, setCurrentRequest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remarkText, setRemarkText] = useState('');
  const [sendingRemark, setSendingRemark] = useState(false);
  const [myRecentList, setMyRecentList] = useState([]);

  // Fetch user's recent requests for quick selection
  useEffect(() => {
    const loadQuickList = async () => {
      try {
        const res = await requestAPI.getMyRequests();
        if (res.data.success && res.data.requests) {
          setMyRecentList(res.data.requests.slice(0, 5));
          if (!initialId && res.data.requests.length > 0) {
            // Pre-select first request if no query param
            fetchRequestDetails(res.data.requests[0].requestId);
            setSearchId(res.data.requests[0].requestId);
          }
        }
      } catch (err) {
        console.warn('Could not load quick requests:', err);
      }
    };
    loadQuickList();
  }, []);

  const fetchRequestDetails = async (idToFetch) => {
    if (!idToFetch) return;
    try {
      setLoading(true);
      setError('');
      const res = await requestAPI.getRequestById(idToFetch);
      if (res.data.success) {
        setCurrentRequest(res.data.request);
      }
    } catch (err) {
      setCurrentRequest(null);
      setError(
        err.response?.data?.message || `No maintenance request found matching "${idToFetch}".`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      setSearchId(initialId);
      fetchRequestDetails(initialId);
    }
  }, [initialId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchId.trim()) {
      navigate(`/track?id=${searchId.trim()}`);
      fetchRequestDetails(searchId.trim());
    }
  };

  const handleSendRemark = async (e) => {
    e.preventDefault();
    if (!remarkText.trim() || !currentRequest) return;

    try {
      setSendingRemark(true);
      const res = await requestAPI.addRemark(currentRequest._id, { text: remarkText.trim() });
      setCurrentRequest((prev) => ({
        ...prev,
        remarks: res.data.remarks,
      }));
      setRemarkText('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post remark');
    } finally {
      setSendingRemark(false);
    }
  };

  const imageSrc = currentRequest?.imageUrl
    ? currentRequest.imageUrl.startsWith('http')
      ? currentRequest.imageUrl
      : `${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000'}${currentRequest.imageUrl}`
    : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Page Title */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
          <Compass className="w-4 h-4" />
          <span>Real-Time Maintenance Monitoring</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Track Maintenance Workflow
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor your maintenance complaints through every stage from initial report to technician completion.
        </p>
      </div>

      {/* Search by Request ID Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value.toUpperCase())}
              placeholder="Enter Request ID (e.g. MXP-4821)..."
              className="w-full pl-10 pr-4 py-2.5 text-xs font-mono font-bold uppercase rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !searchId.trim()}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-600/30 transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Track Request</span>
            )}
          </button>
        </form>

        {/* Quick select chips from user's active requests */}
        {myRecentList.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-slate-400 font-semibold text-[11px]">Your Active Tickets:</span>
            {myRecentList.map((item) => (
              <button
                key={item._id}
                onClick={() => {
                  setSearchId(item.requestId);
                  navigate(`/track?id=${item.requestId}`);
                  fetchRequestDetails(item.requestId);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  currentRequest?.requestId === item.requestId
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {item.requestId}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Request Tracking Body */}
      {currentRequest && (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
          {/* Header Card */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-900">
                    {currentRequest.requestId}
                  </span>
                  <StatusBadge status={currentRequest.status} />
                  <PriorityBadge priority={currentRequest.priority} />
                  <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                    {currentRequest.category}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {currentRequest.title}
                </h2>
                <div className="flex items-center gap-4 text-xs text-slate-400 mt-2 flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    {currentRequest.location}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Submitted {new Date(currentRequest.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* 4-Stage Visual Progress Tracker */}
            <div className="pt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">
                4-Stage Workflow Progression
              </h3>
              <ProgressTracker request={currentRequest} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Details, Photos, Remarks */}
            <div className="lg:col-span-2 space-y-6">
              {/* Detailed Description */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Full Issue Description
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  {currentRequest.description}
                </p>
              </div>

              {/* Photo Evidence */}
              {imageSrc && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <FileImage className="w-4 h-4 text-slate-400" />
                    Uploaded Photograph of Issue
                  </h3>
                  <div className="relative group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-80 flex items-center justify-center bg-black/5">
                    <img
                      src={imageSrc}
                      alt="Maintenance Issue"
                      className="object-contain max-h-80 w-full rounded-2xl"
                    />
                    <a
                      href={imageSrc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-3 right-3 px-3 py-1.5 bg-black/75 hover:bg-black text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors shadow-md"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Full Resolution</span>
                    </a>
                  </div>
                </div>
              )}

              {/* Remarks Thread */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-slate-400" />
                  Maintenance Remarks & Communications ({currentRequest.remarks?.length || 0})
                </h3>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {!currentRequest.remarks || currentRequest.remarks.length === 0 ? (
                    <p className="text-xs text-slate-400 italic p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-center">
                      No remarks recorded yet. You can post a message below to follow up.
                    </p>
                  ) : (
                    currentRequest.remarks.map((r, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                          <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                            {r.role === 'manager' && <Shield className="w-3.5 h-3.5 text-indigo-500" />}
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
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{r.text}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSendRemark} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={remarkText}
                    onChange={(e) => setRemarkText(e.target.value)}
                    placeholder="Type an update or reply to the maintenance team..."
                    className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="submit"
                    disabled={sendingRemark || !remarkText.trim()}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right 1 Col: Specialist & Timeline Milestones */}
            <div className="space-y-6">
              {/* Assigned Technician Card */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  Assigned Technician
                </h3>

                {currentRequest.assignedTechnician ? (
                  <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                        {currentRequest.assignedTechnician.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">
                          {currentRequest.assignedTechnician.name}
                        </p>
                        <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          {currentRequest.assignedTechnician.specialization}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-blue-100 dark:border-blue-900/50 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      <p className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{currentRequest.assignedTechnician.phone}</span>
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Dispatch Status: Assigned & Scheduled
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center space-y-1 border border-slate-100 dark:border-slate-800">
                    <Clock className="w-6 h-6 text-slate-400 mx-auto" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Pending Technician Assignment
                    </p>
                    <p className="text-[11px] text-slate-400">
                      The maintenance manager will assign an on-duty specialist shortly.
                    </p>
                  </div>
                )}
              </div>

              {/* Milestone Event Timeline */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Event Milestones Log
                </h3>

                <div className="relative pl-5 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                  {currentRequest.timeline?.map((event, idx) => (
                    <div key={idx} className="relative text-xs">
                      <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white dark:ring-slate-900" />
                      <p className="font-bold text-slate-900 dark:text-white">
                        {event.status}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {event.note}
                      </p>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {new Date(event.timestamp).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        by {event.updatedBy}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackRequest;
