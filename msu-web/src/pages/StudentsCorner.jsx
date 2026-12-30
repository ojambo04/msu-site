import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMarkdown } from '../hooks/useMarkdown';
import { useContentIndex } from '../hooks/useContentIndex';
import { useSEO } from '../hooks/useSEO';
import ResourceList from '../components/ResourceList';
import TabNavigation from '../components/TabNavigation';
import HeroBanner from '../components/HeroBanner';

const tabs = [
  { id: 'scholarships', label: 'Scholarships' },
  { id: 'jobs', label: 'Job Vacancies' },
  { id: 'exams', label: 'Competitive Exams' },
];

const resolveTab = (location) => {
  const queryTab = new URLSearchParams(location.search).get('tab');
  if (queryTab && tabs.some(t => t.id === queryTab)) return queryTab;
  const hash = location.hash?.replace('#', '');
  if (hash && tabs.some(t => t.id === hash)) return hash;
  if (location.state?.tab && tabs.some(t => t.id === location.state.tab)) return location.state.tab;
  return 'scholarships';
};

const StudentsCorner = () => {
  const { attributes: studentsData, loading: lStudents } = useMarkdown('students.md');
  const { attributes: scholarshipsMeta, loading: lScholarshipsMeta } = useMarkdown('scholarships.md');
  const { data: scholarshipsData, loading: lScholarships } = useContentIndex('scholarships');
  const { attributes: jobsData, loading: lJobs } = useMarkdown('jobs.md');
  const { attributes: examsData, loading: lExams } = useMarkdown('exams.md');
  const location = useLocation();
  const navigate = useNavigate();

  const loading = lStudents || lScholarshipsMeta || lScholarships || lJobs || lExams;

  const [activeTab, setActiveTab] = useState(() => resolveTab(location));

  useSEO({
    title: studentsData?.header?.title || "Students' Corner",
    description: studentsData?.header?.subtitle || "Scholarships, job vacancies, and competitive exam schedules for Mao students.",
  });

  useEffect(() => {
    setActiveTab(resolveTab(location));
  }, [location]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const params = new URLSearchParams(location.search);
    params.set('tab', tabId);
    navigate(
      { pathname: location.pathname, search: `?${params.toString()}`, hash: '' },
      { replace: true, state: { preserveScroll: true } }
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-zinc-800 border-t-[#20387b] dark:border-t-blue-400 rounded-full animate-spin"></div>
      </div>
    );
  }

  const scholarshipYears = scholarshipsData?.years || [];
  const scholarshipHeader = scholarshipsMeta?.header || null;
  const jobs = jobsData?.jobs || jobsData?.items || studentsData?.jobs || [];
  const exams = examsData?.exams || examsData?.items || studentsData?.exams || [];

  const attributes = {
    header: studentsData?.header || {
      tag: "RESOURCE CENTER",
      title: "Students' Corner",
      subtitle: "Your central hub for scholarships, job vacancies, competitive exams, and entrance test schedules."
    },
    scholarshipHeader,
    scholarshipYears,
    jobs,
    exams,
  };

  const { header } = attributes;

  return (
    <div className="w-full flex flex-col items-center bg-[#f8fafc] dark:bg-zinc-950 min-h-screen fade-in">
      
      <HeroBanner 
        title={header?.title || "Students' Corner"} 
        subtitle={header?.subtitle} 
        bannerImage={header?.bannerImage || header?.image}
      />

      {/* Destination Anchors for smooth footer / deep-link scrolling */}
      <div id="scholarships" className="scroll-mt-28"></div>
      <div id="jobs" className="scroll-mt-28"></div>
      <div id="exams" className="scroll-mt-28"></div>

      {/* Main Navigation - Floating Bar */}
      <div className="w-full max-w-6xl mx-auto px-4 mt-[-40px] relative z-10">
        <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={handleTabChange} />
      </div>

      {/* Main Content Area */}
      <div className="w-full mt-4">
        <ResourceList data={attributes} activeTab={activeTab} />
      </div>

    </div>
  );
};

export default StudentsCorner;
