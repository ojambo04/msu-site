import React, { useState, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import EventCard from './EventCard';

const PAST_PAGE_SIZE = 9;

const EventList = ({ upcoming, ongoing, past, activeTab }) => {
  const [pastPage, setPastPage] = useState(1);
  const pastSectionRef = useRef(null);

  const sortedPast = useMemo(() => {
    if (!past || past.length === 0) return [];
    return [...past].sort((a, b) =>
      (b.toDate || b.fromDate || b.date || '').localeCompare(a.toDate || a.fromDate || a.date || '')
    );
  }, [past]);

  const totalPastPages = Math.max(1, Math.ceil(sortedPast.length / PAST_PAGE_SIZE));
  const safePastPage = Math.min(pastPage, totalPastPages);
  const startIdx = (safePastPage - 1) * PAST_PAGE_SIZE;
  const paginatedPast = sortedPast.slice(startIdx, startIdx + PAST_PAGE_SIZE);

  const handlePastPageChange = (nextPage) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPastPages));
    setPastPage(clamped);
    pastSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 pb-20 slide-up" style={{ animationDelay: '100ms' }}>

      {/* Upcoming Events */}
      {activeTab === 'upcoming' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 fade-in">
          {(!upcoming || upcoming.length === 0) ? (
            <div className="col-span-1 md:col-span-2 text-center py-20 text-slate-500 dark:text-zinc-300 bg-white dark:bg-zinc-900 rounded-[20px] border border-slate-200 dark:border-zinc-800 shadow-sm">
              <svg className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-xl font-bold mb-2">No Upcoming Events</h3>
              <p>Check back later for new programs and activities.</p>
            </div>
          ) : (
            upcoming.map((event, index) => (
              <EventCard
                key={event.slug || index}
                event={event}
                variant="featured"
                showTime
                ctaLabel="View Event Details"
              />
            ))
          )}
        </div>
      )}

      {/* Ongoing Programs */}
      {activeTab === 'ongoing' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 fade-in">
          {(!ongoing || ongoing.length === 0) ? (
            <div className="col-span-1 md:col-span-2 text-center py-20 text-slate-500 dark:text-zinc-300 bg-white dark:bg-zinc-900 rounded-[20px] border border-slate-200 dark:border-zinc-800 shadow-sm">
              <svg className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="text-xl font-bold mb-2">No Ongoing Programs</h3>
              <p>Check back later for current initiatives and drives.</p>
            </div>
          ) : (
            ongoing.map((program, index) => (
              <EventCard
                key={program.slug || index}
                event={program}
                variant="featured"
                ctaLabel="View Program Details"
              />
            ))
          )}
        </div>
      )}

      {/* Past Events */}
      {activeTab === 'past' && (
        <div ref={pastSectionRef} className="scroll-mt-28 space-y-8 fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sortedPast.length === 0 ? (
              <div className="col-span-1 md:col-span-3 text-center py-20 text-slate-500 dark:text-zinc-300 bg-white dark:bg-zinc-900 rounded-[20px] border border-slate-200 dark:border-zinc-800 shadow-sm">
                <svg className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-bold mb-2">No Past Events</h3>
                <p>No historical events have been recorded yet.</p>
              </div>
            ) : (
              paginatedPast.map((event, index) => (
                <EventCard
                  key={event.slug || index}
                  event={event}
                  variant="compact"
                  ctaLabel="View Event Details"
                  animationDelay={`${index * 50}ms`}
                />
              ))
            )}
          </div>

          {totalPastPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-sm">
              <p className="text-xs md:text-sm font-medium text-slate-500 dark:text-zinc-400">
                Showing <span className="font-bold text-slate-800 dark:text-zinc-200">{startIdx + 1}</span>–
                <span className="font-bold text-slate-800 dark:text-zinc-200">
                  {Math.min(startIdx + PAST_PAGE_SIZE, sortedPast.length)}
                </span>{' '}
                of <span className="font-bold text-slate-800 dark:text-zinc-200">{sortedPast.length}</span> past events
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePastPageChange(safePastPage - 1)}
                  disabled={safePastPage === 1}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs md:text-sm font-semibold border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPastPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => handlePastPageChange(page)}
                      aria-current={page === safePastPage ? 'page' : undefined}
                      className={`w-9 h-9 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer ${
                        page === safePastPage
                          ? 'bg-[#20387b] text-white shadow-sm'
                          : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handlePastPageChange(safePastPage + 1)}
                  disabled={safePastPage === totalPastPages}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs md:text-sm font-semibold border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-700 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EventList;
