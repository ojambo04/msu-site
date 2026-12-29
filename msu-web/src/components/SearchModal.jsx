import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Loader2 } from 'lucide-react';
import { fetchSearchIndex } from '../utils/fetchContentIndex';

const MAX_RESULTS = 20;

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    if (!hasLoaded) {
      setLoading(true);
      fetchSearchIndex().then((data) => {
        setItems(Array.isArray(data?.items) ? data.items : []);
        setHasLoaded(true);
        setLoading(false);
      });
    }

    return () => clearTimeout(timer);
  }, [isOpen, hasLoaded]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const terms = q.split(/\s+/).filter(Boolean);
    return items
      .filter((item) => {
        const haystack = `${item.title || ''} ${item.category || ''} ${item.snippet || ''} ${item.keywords || ''}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, MAX_RESULTS);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSelect = (item) => {
    if (!item?.url) return;
    onClose();
    navigate(item.url);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/60 backdrop-blur-xs fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Portal"
        className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-zinc-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notices, events, jobs, exams..."
            className="flex-1 bg-transparent text-sm md:text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
          />
          {loading && <Loader2 className="w-4 h-4 text-slate-400 animate-spin shrink-0" />}
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 rounded-md border border-slate-200 dark:border-zinc-700 cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="py-10 px-4 text-center text-xs md:text-sm text-slate-500 dark:text-zinc-400">
              Type a keyword to search across Events, Notices, Job Vacancies, and Competitive Exams.
            </div>
          ) : loading && items.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs md:text-sm text-slate-500 dark:text-zinc-400">
              Loading search index...
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <p className="text-sm font-semibold text-slate-800 dark:text-zinc-200">No results found</p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                No portal entries matched &ldquo;{query.trim()}&rdquo;.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/60'
                          : 'hover:bg-slate-50 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-[#20387b] dark:text-blue-300 border border-slate-200/70 dark:border-zinc-700 shrink-0">
                            {item.category}
                          </span>
                          <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </span>
                        </div>
                        {item.snippet && (
                          <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                            {item.snippet}
                          </p>
                        )}
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isActive
                            ? 'text-[#20387b] dark:text-blue-400 translate-x-0.5'
                            : 'text-slate-300 dark:text-zinc-600'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/50 flex items-center justify-between text-[11px] text-slate-400 dark:text-zinc-500">
          <span>Use ↑ ↓ to navigate, Enter to open</span>
          <span>Ctrl+K / Cmd+K</span>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
