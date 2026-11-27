import React from 'react';
import { Check, Clock, Wrench, CheckCircle2, AlertOctagon, User } from 'lucide-react';

export const ProgressTracker = ({ request }) => {
  if (!request) return null;

  const status = request.status;
  const isRejected = status === 'Rejected' || status === 'Cancelled';

  const steps = [
    {
      id: 1,
      title: 'Request Submitted',
      description: 'Logged into maintenance queue',
      key: 'Pending',
    },
    {
      id: 2,
      title: 'Technician Assigned',
      description: request.assignedTechnician ? `Assigned to ${request.assignedTechnician.name}` : 'Awaiting team assignment',
      key: 'Assigned',
    },
    {
      id: 3,
      title: 'Work in Progress',
      description: 'Technician diagnosing & repairing',
      key: 'In Progress',
    },
    {
      id: 4,
      title: 'Issue Resolved',
      description: 'Work completed and verified',
      key: 'Completed',
    },
  ];

  const getStepIndex = (currentStatus) => {
    switch (currentStatus) {
      case 'Pending':
        return 1;
      case 'Assigned':
        return 2;
      case 'In Progress':
        return 3;
      case 'Completed':
        return 4;
      default:
        return 1;
    }
  };

  const activeIndex = getStepIndex(status);

  // Find timeline dates for steps
  const getTimelineDate = (stepKey) => {
    if (!request.timeline) return null;
    const entry = request.timeline.find((t) => t.status === stepKey);
    if (!entry) return null;
    return new Date(entry.timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="w-full py-4">
      {isRejected ? (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 flex items-center gap-3">
          <AlertOctagon className="w-5 h-5 flex-shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="font-semibold text-sm">Request {status}</p>
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">
              This maintenance request was not approved or was cancelled. Refer to the remarks below.
            </p>
          </div>
        </div>
      ) : (
        <div className="relative">
          {/* Progress bar background line */}
          <div className="hidden sm:block absolute top-5 left-8 right-8 h-1 bg-slate-200 dark:bg-slate-800 -z-0">
            <div
              className="h-full bg-blue-600 transition-all duration-500 rounded-full"
              style={{
                width: `${((Math.min(activeIndex, 4) - 1) / 3) * 100}%`,
              }}
            />
          </div>

          {/* Stepper items */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 sm:gap-2">
            {steps.map((step) => {
              const isCompleted = activeIndex > step.id || (activeIndex === 4 && step.id === 4);
              const isCurrent = activeIndex === step.id && activeIndex !== 4;
              const dateText = getTimelineDate(step.key);

              return (
                <div key={step.id} className="flex sm:flex-col items-start sm:items-center text-left sm:text-center relative z-10 gap-3 sm:gap-1.5">
                  {/* Step icon node */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 flex-shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                        : isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-950/60 shadow-md shadow-blue-500/30 animate-pulse'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : isCurrent ? (
                      step.id === 1 ? (
                        <Clock className="w-4 h-4" />
                      ) : step.id === 2 ? (
                        <Wrench className="w-4 h-4" />
                      ) : step.id === 3 ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )
                    ) : (
                      <span>{step.id}</span>
                    )}
                  </div>

                  {/* Step Labels */}
                  <div className="flex-1 min-w-0 sm:mt-1">
                    <p
                      className={`text-xs font-bold leading-tight ${
                        isCompleted || isCurrent
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal mt-0.5 line-clamp-2">
                      {step.description}
                    </p>
                    {dateText && (
                      <span className="inline-block text-[10px] text-blue-600 dark:text-blue-400 font-medium mt-1 bg-blue-50 dark:bg-blue-950/40 px-1.5 py-0.5 rounded">
                        {dateText}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressTracker;
