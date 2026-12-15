import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Accessible custom dropdown selector with rich option styling, badges, and dark mode support.
 */
const SelectDropdown = ({
  id,
  label,
  value,
  options = [],
  onChange,
  icon: Icon,
  className = 'w-full sm:w-64',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0] || null;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative shrink-0 ${className}`}>
      {label && (
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
      )}

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border text-xs md:text-sm font-semibold transition-all duration-150 cursor-pointer select-none shadow-sm ${
          isOpen
            ? 'bg-white dark:bg-zinc-800 border-[#20387b] dark:border-blue-500 ring-2 ring-[#20387b]/15 dark:ring-blue-500/20 text-slate-900 dark:text-white'
            : 'bg-slate-50/90 dark:bg-zinc-800/80 border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-100 hover:bg-white dark:hover:bg-zinc-800 hover:border-slate-300 dark:hover:border-zinc-600'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {Icon && <Icon className="w-4 h-4 text-[#20387b] dark:text-blue-400 shrink-0" />}
          <span className="truncate">{selectedOption?.label || value}</span>
          {selectedOption?.badge && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                selectedOption.badgeTone === 'emerald'
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60'
                  : 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60'
              }`}
            >
              {selectedOption.badge}
            </span>
          )}
        </span>

        <ChevronDown
          className={`w-4 h-4 text-slate-400 dark:text-zinc-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#20387b] dark:text-blue-400' : ''
          }`}
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute right-0 mt-2 w-full min-w-[240px] z-30 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-700/80 shadow-xl shadow-slate-900/10 dark:shadow-black/40 p-1.5 space-y-0.5 fade-in"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs md:text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-[#20387b] dark:text-blue-300 font-bold'
                      : 'text-slate-700 dark:text-zinc-300 font-medium hover:bg-slate-100/80 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0 truncate">
                    <span className="truncate">{opt.label}</span>
                    {opt.badge && (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                          opt.badgeTone === 'emerald'
                            ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60'
                            : 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60'
                        }`}
                      >
                        {opt.badge}
                      </span>
                    )}
                  </span>

                  {isSelected && <Check className="w-4 h-4 text-[#20387b] dark:text-blue-400 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default SelectDropdown;
