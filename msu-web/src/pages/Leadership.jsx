import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { useMarkdown } from '../hooks/useMarkdown';
import { useContentIndex } from '../hooks/useContentIndex';
import { useSEO } from '../hooks/useSEO';
import TabNavigation from '../components/TabNavigation';
import SelectDropdown from '../components/SelectDropdown';
import ExecutiveLeaders from '../components/ExecutiveLeaders';
import OfficeBearers from '../components/OfficeBearers';
import ConstituentUnits from '../components/ConstituentUnits';
import SubordinateBodies from '../components/SubordinateBodies';
import HeroBanner from '../components/HeroBanner';

const tabs = [
  { id: 'executive', label: 'Central Executive Leadership' },
  { id: 'units', label: 'Constituent Units & Branches' },
  { id: 'bodies', label: 'Subordinate Bodies & Cells' }
];

const resolveTab = (location) => {
  const queryTab = new URLSearchParams(location.search).get('tab');
  if (queryTab && tabs.some(t => t.id === queryTab)) return queryTab;
  const hash = location.hash?.replace('#', '');
  if (hash && tabs.some(t => t.id === hash)) return hash;
  if (location.state?.tab && tabs.some(t => t.id === location.state.tab)) return location.state.tab;
  return 'executive';
};

const Leadership = () => {
  const { data: execData, loading: lExec } = useContentIndex('leadership');
  const { attributes: unitsData, loading: lUnits } = useMarkdown('constituentUnits.md');
  const { attributes: bodiesData, loading: lBodies } = useMarkdown('subordinateBodies.md');
  const location = useLocation();
  const navigate = useNavigate();

  const loading = lExec || lUnits || lBodies;

  const [activeTab, setActiveTab] = useState(() => resolveTab(location));

  const execHeader = execData?.header;
  const currentHeader = activeTab === 'units'
    ? unitsData?.header || { title: 'Constituent Units & Branches', subtitle: 'Regional and institutional constituent units of Mao Students\' Union.' }
    : activeTab === 'bodies'
      ? bodiesData?.header || { title: 'Subordinate Bodies & Cells', subtitle: 'Specialized constitutional commissions, boards, and councils under MSU.' }
      : execHeader || { title: 'Executive Council', subtitle: 'Central Executive Council leadership and office bearers.' };

  useSEO({
    title: currentHeader.title,
    description: currentHeader.subtitle,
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

  // Normalize tenures list (supports both new `tenures` array and legacy flat structure)
  const tenuresList = useMemo(() => {
    if (Array.isArray(execData?.tenures) && execData.tenures.length > 0) {
      return execData.tenures;
    }
    if (execData?.keyLeaders || execData?.officeBearers) {
      return [
        {
          tenure: 'Current Tenure',
          isActive: true,
          keyLeaders: execData.keyLeaders || [],
          officeBearers: execData.officeBearers || []
        }
      ];
    }
    return [];
  }, [execData]);

  // Active council is the one marked `isActive`, falling back to the first entry
  const activeTenureObj = useMemo(() => {
    return tenuresList.find((t) => t.isActive) || tenuresList[0] || null;
  }, [tenuresList]);

  const [selectedTenure, setSelectedTenure] = useState('');

  // Reset to the active tenure whenever leadership data loads
  useEffect(() => {
    if (activeTenureObj?.tenure) {
      setSelectedTenure(activeTenureObj.tenure);
    }
  }, [activeTenureObj]);

  const displayedCouncil = useMemo(() => {
    return tenuresList.find((t) => t.tenure === selectedTenure) || activeTenureObj;
  }, [tenuresList, selectedTenure, activeTenureObj]);

  const unitsList = unitsData?.units || [];
  const bodiesList = bodiesData?.bodies || [];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-slate-200 dark:border-zinc-800 border-t-[#20387b] dark:border-t-blue-400 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center pb-20 bg-slate-50 dark:bg-zinc-950 min-h-screen fade-in">

      <HeroBanner
        title={currentHeader.title || 'Executive Council'}
        subtitle={currentHeader.subtitle}
        bannerImage={currentHeader?.bannerImage || currentHeader?.image || execHeader?.bannerImage}
      />

      {/* Destination Anchors for smooth footer / deep-link scrolling */}
      <div id="executive" className="scroll-mt-28"></div>
      <div id="units" className="scroll-mt-28"></div>
      <div id="bodies" className="scroll-mt-28"></div>

      {/* Main Navigation - Floating Bar */}
      <div className="w-full max-w-6xl mx-auto px-4 mt-[-40px] relative z-10">
        <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={handleTabChange} />
      </div>

      {/* Content Rendering based on Active Tab */}
      <div className="w-full">
        {activeTab === 'executive' && displayedCouncil && (
          <div className="fade-in">
            {/* Tenure Selector Bar */}
            <div className="w-full max-w-6xl mx-auto px-4 pt-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 md:px-6 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800/60 flex items-center justify-center text-[#20387b] dark:text-blue-300 shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                        {displayedCouncil.tenure} Tenure
                      </span>
                      {displayedCouncil.isActive ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
                          Active Council
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60">
                          Past Council
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                      Executive Council serves a 2-year term. {tenuresList.length > 1 ? 'Switch tenures to view past councils.' : 'Past councils will appear in the dropdown once added.'}
                    </p>
                  </div>
                </div>

                {/* Tenure Dropdown */}
                <SelectDropdown
                  id="tenure-select"
                  label="Select Executive Council Tenure"
                  value={displayedCouncil.tenure}
                  onChange={setSelectedTenure}
                  icon={Calendar}
                  className="w-full sm:w-72"
                  options={tenuresList.map((item) => ({
                    value: item.tenure,
                    label: item.tenure,
                    badge: item.isActive ? 'Active' : 'Past',
                    badgeTone: item.isActive ? 'emerald' : 'amber',
                  }))}
                />
              </div>
            </div>

            <ExecutiveLeaders key={`leaders-${displayedCouncil.tenure}`} leaders={displayedCouncil.keyLeaders} />
            <OfficeBearers key={`bearers-${displayedCouncil.tenure}`} bearers={displayedCouncil.officeBearers} />
          </div>
        )}

        {activeTab === 'units' && (
          <div className="fade-in">
            <ConstituentUnits units={unitsList} />
          </div>
        )}

        {activeTab === 'bodies' && (
          <div className="fade-in">
            <SubordinateBodies bodies={bodiesList} />
          </div>
        )}
      </div>

    </div>
  );
};

export default Leadership;
