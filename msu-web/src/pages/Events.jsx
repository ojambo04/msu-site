import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useContentIndex } from '../hooks/useContentIndex';
import { useSEO } from '../hooks/useSEO';
import { getEffectiveEventStatus } from '../utils/eventStatus';
import EventList from '../components/EventList';
import TabNavigation from '../components/TabNavigation';
import HeroBanner from '../components/HeroBanner';

const validTabs = new Set(['upcoming', 'ongoing', 'past']);

const resolveTab = (location) => {
  const queryTab = new URLSearchParams(location.search).get('tab');
  if (queryTab && validTabs.has(queryTab)) return queryTab;
  const hash = location.hash?.replace('#', '');
  if (hash && validTabs.has(hash)) return hash;
  if (location.state?.tab && validTabs.has(location.state.tab)) return location.state.tab;
  return 'upcoming';
};

const Events = () => {
  const { data, loading } = useContentIndex('events');
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(() => resolveTab(location));

  useSEO({
    title: data?.header?.title || 'Events & Programs',
    description: data?.header?.subtitle || "Upcoming, ongoing, and past cultural, literary, and community events of the Mao Students' Union.",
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

  const { header, events = [] } = data;

  // Split the flat events array by real-time effective status based on current date
  // Upcoming events are sorted chronologically ascending (closest upcoming first)
  const upcoming = events
    .filter(e => getEffectiveEventStatus(e) === 'upcoming')
    .sort((a, b) => (a.fromDate || a.date || '').localeCompare(b.fromDate || b.date || ''));

  // Ongoing events sorted by fromDate ascending
  const ongoing = events
    .filter(e => getEffectiveEventStatus(e) === 'ongoing')
    .sort((a, b) => (a.fromDate || a.date || '').localeCompare(b.fromDate || b.date || ''));

  // Past events are sorted descending (most recent first)
  const past = events
    .filter(e => getEffectiveEventStatus(e) === 'past')
    .sort((a, b) => (b.toDate || b.fromDate || b.date || '').localeCompare(a.toDate || a.fromDate || a.date || ''));

  return (
    <div className="w-full flex flex-col items-center bg-[#f8fafc] dark:bg-zinc-950 min-h-screen fade-in">
      
      <HeroBanner 
        title={header?.title || "Events & Programs"} 
        subtitle={header?.subtitle} 
        bannerImage={header?.bannerImage || header?.image}
      />

      {/* Main Navigation - Floating Bar */}
      <div className="w-full max-w-6xl mx-auto px-4 mt-[-40px] relative z-10">
        <TabNavigation 
          tabs={[
            { id: 'upcoming', label: 'Upcoming Events' },
            { id: 'ongoing', label: 'Ongoing Programs' },
            { id: 'past', label: 'Past Events' },
          ]} 
          activeTab={activeTab} 
          onTabChange={handleTabChange} 
        />
      </div>

      {/* Main Content Area */}
      <div className="w-full mt-4">
        <EventList upcoming={upcoming} ongoing={ongoing} past={past} activeTab={activeTab} />
      </div>

    </div>
  );
};

export default Events;
