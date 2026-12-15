import React, { useMemo, useState, useEffect } from 'react';
import { Building2, Calendar, GraduationCap, Search, Users, X } from 'lucide-react';
import ImageViewerGallery from './ImageViewerGallery';
import SelectDropdown from './SelectDropdown';

const normalizeStringList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((v) => String(typeof v === 'object' && v !== null ? v.name || '' : v).trim())
      .filter(Boolean);
  }
  return [String(typeof value === 'object' && value !== null ? value.name || '' : value).trim()].filter(Boolean);
};

const groupScholarshipsBySchool = (items = []) => {
  const schoolMap = new Map();

  items.forEach((item) => {
    const rawSchool = (item?.school || '').trim();
    if (!rawSchool) return;

    const key = rawSchool.toLowerCase();
    if (!schoolMap.has(key)) {
      schoolMap.set(key, {
        school: rawSchool,
        recipients: [],
        sponsors: [],
      });
    }

    const group = schoolMap.get(key);
    const recipients = [
      ...normalizeStringList(item.recipient),
      ...normalizeStringList(item.recipients),
    ];
    const sponsors = [
      ...normalizeStringList(item.sponsor),
      ...normalizeStringList(item.sponsors),
    ];

    recipients.forEach((r) => {
      if (!group.recipients.includes(r)) {
        group.recipients.push(r);
      }
    });

    sponsors.forEach((s) => {
      if (!group.sponsors.includes(s)) {
        group.sponsors.push(s);
      }
    });
  });

  return Array.from(schoolMap.values());
};

const EmptyState = ({ message, description }) => (
  <div className="col-span-1 md:col-span-2 text-center py-20 text-slate-500 bg-white dark:bg-zinc-900 rounded-[20px] border border-slate-200 dark:border-zinc-800 shadow-sm w-full">
    <svg className="w-12 h-12 mx-auto mb-4 text-slate-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
    </svg>
    <h3 className="text-xl font-bold mb-2">{message}</h3>
    <p>{description}</p>
  </div>
);

const ResourceList = ({ data, activeTab }) => {
  const scholarshipYears = useMemo(() => {
    const years = data?.scholarshipYears || [];
    return [...years].sort((a, b) => {
      const ya = String(a?.year || a?.slug || '');
      const yb = String(b?.year || b?.slug || '');
      return yb.localeCompare(ya, undefined, { numeric: true });
    });
  }, [data?.scholarshipYears]);

  const availableYears = useMemo(
    () => scholarshipYears.map((entry) => String(entry?.year || entry?.slug || '').trim()).filter(Boolean),
    [scholarshipYears]
  );

  const [selectedYear, setSelectedYear] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (availableYears.length === 0) {
      setSelectedYear('');
    } else if (!selectedYear || !availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0]);
    }
  }, [availableYears, selectedYear]);

  const activeYearEntry = useMemo(
    () => scholarshipYears.find((entry) => String(entry?.year || entry?.slug || '').trim() === selectedYear) || null,
    [scholarshipYears, selectedYear]
  );

  const groupedScholarships = useMemo(
    () => groupScholarshipsBySchool(activeYearEntry?.records || []),
    [activeYearEntry]
  );

  const filteredScholarships = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return groupedScholarships;
    return groupedScholarships.filter(
      (row) =>
        row.school.toLowerCase().includes(q) ||
        row.recipients.some((r) => r.toLowerCase().includes(q)) ||
        row.sponsors.some((s) => s.toLowerCase().includes(q))
    );
  }, [groupedScholarships, searchQuery]);

  const yearStats = useMemo(() => {
    let totalRecipients = 0;
    const uniqueSponsors = new Set();
    groupedScholarships.forEach((row) => {
      totalRecipients += row.recipients.length;
      row.sponsors.forEach((s) => uniqueSponsors.add(s.toLowerCase()));
    });
    return {
      schools: groupedScholarships.length,
      recipients: totalRecipients,
      sponsors: uniqueSponsors.size,
    };
  }, [groupedScholarships]);

  const felicitationImages = useMemo(
    () =>
      (activeYearEntry?.felicitationImages || [])
        .map((item) => {
          if (typeof item === 'string') return item;
          if (!item?.image) return null;
          return {
            url: item.image,
            caption: item.caption,
          };
        })
        .filter(Boolean),
    [activeYearEntry]
  );

  const renderNameList = (items) => {
    if (!items || items.length === 0) {
      return <span className="text-slate-400 dark:text-zinc-500">—</span>;
    }
    if (items.length === 1) {
      return <span className="font-medium">{items[0]}</span>;
    }
    return (
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2"></span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  };

  const renderScholarships = () => {
    if (scholarshipYears.length === 0) {
      return (
        <div className="fade-in">
          <EmptyState
            message="No Scholarship Records Found"
            description="Scholarship recipients and sponsors will appear here once added."
          />
        </div>
      );
    }

    const headerTitle = data?.scholarshipHeader?.title || 'Scholarships';
    const headerSubtitle =
      data?.scholarshipHeader?.subtitle ||
      'Directory of scholarship recipients and sponsors across schools.';

    return (
      <div className="fade-in space-y-8">
        {/* Premium Hero / Summary Card with Year Selector */}
        <div className="relative rounded-3xl bg-gradient-to-br from-white via-slate-50/90 to-blue-50/60 dark:from-zinc-900 dark:via-zinc-900 dark:to-blue-950/30 border border-slate-200/90 dark:border-zinc-800 p-6 md:p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
          <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-3xl bg-gradient-to-r from-[#20387b] via-blue-600 to-amber-500"></div>

          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-serif tracking-tight">
                {headerTitle} {selectedYear ? `(${selectedYear})` : ''}
              </h2>
              <p className="text-slate-600 dark:text-zinc-400 text-sm mt-1.5 max-w-2xl leading-relaxed">
                {headerSubtitle}
              </p>

              {/* Quick Stats Pills */}
              <div className="flex flex-wrap items-center gap-2.5 mt-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700/80 text-xs font-semibold text-slate-700 dark:text-zinc-300 shadow-xs">
                  <Building2 className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-bold text-[#20387b] dark:text-blue-300">{yearStats.schools}</span>
                  <span>{yearStats.schools === 1 ? 'School' : 'Schools'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700/80 text-xs font-semibold text-slate-700 dark:text-zinc-300 shadow-xs">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-bold text-[#20387b] dark:text-blue-300">{yearStats.recipients}</span>
                  <span>{yearStats.recipients === 1 ? 'Recipient' : 'Recipients'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700/80 text-xs font-semibold text-slate-700 dark:text-zinc-300 shadow-xs">
                  <Users className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-bold text-[#20387b] dark:text-blue-300">{yearStats.sponsors}</span>
                  <span>{yearStats.sponsors === 1 ? 'Sponsor' : 'Sponsors'}</span>
                </span>
              </div>
            </div>

            {availableYears.length > 0 && (
              <SelectDropdown
                id="scholarship-year-select"
                label="Select Scholarship Year"
                value={selectedYear}
                onChange={(yr) => {
                  setSelectedYear(yr);
                  setSearchQuery('');
                }}
                icon={Calendar}
                className="w-full sm:w-64"
                options={availableYears.map((year, idx) => ({
                  value: year,
                  label: `Year ${year}`,
                  badge: idx === 0 ? 'Latest' : undefined,
                  badgeTone: 'emerald',
                }))}
              />
            )}
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <p className="text-xs md:text-sm font-medium text-slate-500 dark:text-zinc-400">
            Showing <span className="font-bold text-slate-800 dark:text-zinc-200">{filteredScholarships.length}</span> of{' '}
            <span className="font-bold text-slate-800 dark:text-zinc-200">{groupedScholarships.length}</span>{' '}
            {groupedScholarships.length === 1 ? 'school' : 'schools'}
          </p>

          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search school, recipient, or sponsor..."
              className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 placeholder-slate-400 text-xs md:text-sm rounded-xl border border-slate-200 dark:border-zinc-800 focus:outline-none focus:border-[#20387b] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#20387b]/10 transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Bordered Scholarship Table */}
        {filteredScholarships.length === 0 ? (
          <div className="text-center py-14 px-6 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">No matching scholarship records</p>
            <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
              Try clearing or adjusting your search query.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Responsive Cards (< md) */}
            <div className="md:hidden space-y-4">
              {filteredScholarships.map((row, index) => (
                <div
                  key={row.school}
                  className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-300 dark:border-zinc-700 shadow-sm overflow-hidden"
                >
                  <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-[#1a2e66] to-[#20387b] text-white">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/15 text-xs font-mono font-bold shrink-0">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold font-serif text-sm leading-snug">
                        {row.school}
                      </h3>
                      {row.recipients.length > 1 && (
                        <span className="inline-block mt-1 text-[11px] font-medium text-blue-100">
                          {row.recipients.length} Recipients
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="divide-y divide-slate-200 dark:divide-zinc-700/80 text-sm">
                    <div className="p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5">
                        Recipient Name
                      </p>
                      <div className="text-slate-700 dark:text-zinc-200">
                        {renderNameList(row.recipients)}
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50/50 dark:bg-zinc-800/20">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5">
                        Sponsors
                      </p>
                      <div className="text-slate-700 dark:text-zinc-200">
                        {renderNameList(row.sponsors)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Bordered Table (>= md) */}
            <div className="hidden md:block bg-white dark:bg-zinc-900 rounded-2xl border border-slate-300 dark:border-zinc-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gradient-to-r from-[#1a2e66] to-[#20387b] text-white text-xs uppercase tracking-wider">
                      <th className="py-4 px-5 font-bold w-20 text-center border border-[#2d4894]">Sl. No</th>
                      <th className="py-4 px-5 font-bold border border-[#2d4894]">School</th>
                      <th className="py-4 px-5 font-bold border border-[#2d4894]">Recipient Name</th>
                      <th className="py-4 px-5 font-bold border border-[#2d4894]">Sponsors</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {filteredScholarships.map((row, index) => (
                      <tr
                        key={row.school}
                        className="even:bg-slate-50/50 dark:even:bg-zinc-800/20 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-colors align-top"
                      >
                        <td className="py-4 px-5 text-center border border-slate-200 dark:border-zinc-700/80">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 dark:bg-zinc-800 text-xs font-mono font-bold text-slate-600 dark:text-zinc-300">
                            {index + 1}
                          </span>
                        </td>
                        <td className="py-4 px-5 border border-slate-200 dark:border-zinc-700/80">
                          <div className="font-bold text-slate-900 dark:text-white font-serif text-[15px] leading-snug">
                            {row.school}
                          </div>
                          {row.recipients.length > 1 && (
                            <span className="inline-block mt-1.5 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                              {row.recipients.length} Recipients
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-5 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700/80">
                          {renderNameList(row.recipients)}
                        </td>
                        <td className="py-4 px-5 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700/80">
                          {renderNameList(row.sponsors)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {felicitationImages.length > 0 && (
          <div className="fade-in bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/90 dark:border-zinc-800 p-6 md:p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
            <ImageViewerGallery
              key={`felicitation-${selectedYear}`}
              images={felicitationImages}
              title={`Felicitation of Recipients (${selectedYear})`}
            />
          </div>
        )}
      </div>
    );
  };

  const renderJobs = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 fade-in">
      {(!data?.jobs || data.jobs.length === 0) ? (
        <EmptyState message="No Job Vacancies" description="There are currently no job openings listed." />
      ) : (
        data.jobs.map((item, i) => (
          <div key={i} className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                  {item.department}
                </span>
              </div>
              <h3 className="text-[22px] font-bold font-serif text-[#0f172a] dark:text-white mb-3 leading-snug">{item.title}</h3>
              <p className="text-[15px] text-slate-500 dark:text-zinc-400 mb-6 leading-relaxed font-medium">{item.description}</p>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-5 border-t border-slate-100 dark:border-zinc-800">
              <div className="flex items-center text-[13.5px] font-bold text-rose-600 dark:text-rose-500 bg-rose-50 dark:bg-rose-900/20 px-3 py-1.5 rounded-lg">
                <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Deadline: {item.deadline}
              </div>
              <a href={item.link} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto bg-[#20387b] hover:bg-[#152554] text-white text-sm font-bold py-2.5 px-6 rounded-full transition-colors flex items-center justify-center shadow-md hover:shadow-lg">
                View Details
                <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H16M16 6V12M16 6L8 14" />
                </svg>
              </a>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderExams = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 fade-in">
      {(!data?.exams || data.exams.length === 0) ? (
        <EmptyState message="No Exams Scheduled" description="There are currently no competitive exams scheduled." />
      ) : (
        data.exams.map((item, i) => (
          <div key={i} className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-100 dark:border-purple-800 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                  {item.category} Exam
                </span>
              </div>
              <h3 className="text-[22px] font-bold font-serif text-[#0f172a] dark:text-white mb-3 leading-snug">{item.title}</h3>
              <p className="text-[15px] text-slate-500 dark:text-zinc-400 mb-6 leading-relaxed font-medium">{item.description}</p>
            </div>

            <div className="flex flex-col xl:flex-row justify-between items-center gap-4 pt-5 border-t border-slate-100 dark:border-zinc-800">
              <div className="flex flex-col sm:flex-row xl:flex-col gap-2 sm:gap-4 xl:gap-1 w-full xl:w-auto">
                <div className="flex items-center text-[13px] font-bold text-emerald-600 dark:text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-md w-full sm:w-auto justify-center xl:justify-start">
                  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  Opens: {item.openingDate}
                </div>
                <div className="flex items-center text-[13px] font-bold text-rose-600 dark:text-rose-500 bg-rose-50 dark:bg-rose-900/20 px-3 py-1 rounded-md w-full sm:w-auto justify-center xl:justify-start">
                  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Closes: {item.closingDate}
                </div>
              </div>
              <a href={item.link} target="_blank" rel="noopener noreferrer" className="w-full xl:w-auto bg-[#20387b] hover:bg-[#152554] text-white text-sm font-bold py-2.5 px-6 rounded-full transition-colors flex items-center justify-center shadow-md hover:shadow-lg mt-2 xl:mt-0 shrink-0">
                Apply Now
                <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H16M16 6V12M16 6L8 14" />
                </svg>
              </a>
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="w-full max-w-6xl mx-auto px-4 pb-20 slide-up" style={{ animationDelay: '100ms' }}>

      {/* Content Area */}
      {activeTab === 'scholarships' && renderScholarships()}
      {activeTab === 'jobs' && renderJobs()}
      {activeTab === 'exams' && renderExams()}

    </div>
  );
};

export default ResourceList;
