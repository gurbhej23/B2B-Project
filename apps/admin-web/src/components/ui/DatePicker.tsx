import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface DatePickerProps {
  label?: string;
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parseIsoDate(iso: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function toIsoDate(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Select date',
  minDate,
  maxDate,
  size = 'md',
  className = '',
  disabled = false,
}) => {
  const selectedDate = parseIsoDate(value);
  const today = new Date();
  const todayIso = toIsoDate(today);

  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState<number>(
    selectedDate ? selectedDate.getFullYear() : today.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(
    selectedDate ? selectedDate.getMonth() : today.getMonth()
  );
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});

  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedDate) {
      setViewYear(selectedDate.getFullYear());
      setViewMonth(selectedDate.getMonth());
    }
  }, [value]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popoverHeight = 320;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpwards = spaceBelow < popoverHeight && rect.top > spaceBelow;

    setPopoverStyle({
      position: 'fixed',
      left: Math.min(rect.left, window.innerWidth - 304),
      width: 288,
      ...(openUpwards
        ? { bottom: window.innerHeight - rect.top + 6 }
        : { top: rect.bottom + 6 }),
      zIndex: 9999,
      backgroundColor: '#FFFFFF',
      opacity: 1,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const calendarCells: Array<{ day: number; monthOffset: -1 | 0 | 1; iso: string }> = [];

  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const dt = new Date(viewYear, viewMonth - 1, d);
    calendarCells.push({ day: d, monthOffset: -1, iso: toIsoDate(dt) });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(viewYear, viewMonth, d);
    calendarCells.push({ day: d, monthOffset: 0, iso: toIsoDate(dt) });
  }
  const remaining = 42 - calendarCells.length;
  for (let d = 1; d <= remaining; d++) {
    const dt = new Date(viewYear, viewMonth + 1, d);
    calendarCells.push({ day: d, monthOffset: 1, iso: toIsoDate(dt) });
  }

  const formattedDisplay = selectedDate
    ? `${String(selectedDate.getDate()).padStart(2, '0')} ${SHORT_MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`
    : '';

  const sizeClasses =
    size === 'sm'
      ? 'text-xs py-2 px-2.5'
      : size === 'lg'
        ? 'text-sm py-3 px-3.5'
        : 'text-xs p-2.5';

  return (
    <div ref={triggerRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 ${sizeClasses} border rounded-xl bg-white transition-all text-left ${
          isOpen
            ? 'border-[#F47732] ring-2 ring-[#F47732]/20'
            : 'border-[#F0E0D5] hover:border-[#F47732]'
        } ${disabled ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''}`}
      >
        <span className="flex items-center gap-2 truncate">
          <Calendar className="h-3.5 w-3.5 text-[#F47732] shrink-0" />
          {label && (
            <span className="text-[11px] font-bold text-[#737373] shrink-0">{label}:</span>
          )}
          <span className={formattedDisplay ? 'font-semibold text-[#292929]' : 'text-[#737373]'}>
            {formattedDisplay || placeholder}
          </span>
        </span>
        {value && !disabled ? (
          <span
            role="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            className="p-0.5 rounded-full text-[#737373] hover:text-[#E95B2A] hover:bg-[#FFF8F3]"
            title="Clear date"
          >
            <X className="h-3.5 w-3.5" />
          </span>
        ) : null}
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            style={popoverStyle}
            className="animate-dropdown-in rounded-2xl border border-[#F0E0D5] bg-white !bg-white p-3.5 shadow-2xl shadow-black/15 font-sans select-none"
          >
            {/* Header: Month / Year + Arrows */}
            <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-[#F0E0D5]">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg text-[#737373] hover:text-[#E95B2A] hover:bg-[#FFF8F3] transition-colors"
                title="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5">
                <select
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="text-xs font-bold text-[#292929] bg-[#FFF8F3] border border-[#F0E0D5] rounded-lg px-2 py-1 focus:outline-none focus:border-[#F47732] cursor-pointer"
                >
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="text-xs font-bold text-[#292929] bg-[#FFF8F3] border border-[#F0E0D5] rounded-lg px-2 py-1 focus:outline-none focus:border-[#F47732] cursor-pointer"
                >
                  {Array.from({ length: 16 }, (_, i) => today.getFullYear() - 2 + i).map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg text-[#737373] hover:text-[#E95B2A] hover:bg-[#FFF8F3] transition-colors"
                title="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAYS.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[10px] font-bold uppercase text-[#737373] py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((cell, idx) => {
                const isSelected = value === cell.iso;
                const isToday = todayIso === cell.iso;
                const isOtherMonth = cell.monthOffset !== 0;
                const isOutOfRange =
                  (minDate && cell.iso < minDate) || (maxDate && cell.iso > maxDate);

                return (
                  <button
                    key={`${cell.iso}-${idx}`}
                    type="button"
                    disabled={Boolean(isOutOfRange)}
                    onClick={() => {
                      if (isOutOfRange) return;
                      onChange(cell.iso);
                      setIsOpen(false);
                    }}
                    className={`h-8 w-full rounded-lg text-xs font-medium flex items-center justify-center transition-colors ${
                      isOutOfRange
                        ? 'text-slate-300 cursor-not-allowed opacity-50'
                        : isSelected
                          ? 'bg-[#F47732] text-white font-bold shadow-xs'
                          : isToday
                            ? 'border border-[#F47732] text-[#E95B2A] font-bold bg-[#FFF8F3]'
                            : isOtherMonth
                              ? 'text-slate-300 hover:bg-slate-50'
                              : 'text-[#292929] hover:bg-[#FFF8F3] hover:text-[#E95B2A]'
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {/* Footer: Clear & Today */}
            <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-[#F0E0D5]">
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setIsOpen(false);
                }}
                className="px-2.5 py-1 text-[11px] font-semibold text-[#737373] hover:text-[#292929] hover:bg-slate-100 rounded-lg transition-colors"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(todayIso);
                  setViewYear(today.getFullYear());
                  setViewMonth(today.getMonth());
                  setIsOpen(false);
                }}
                className="px-3 py-1 text-[11px] font-bold text-[#E95B2A] bg-[#FFF8F3] hover:bg-[#FFE3D0] border border-[#F0E0D5] rounded-lg transition-colors"
              >
                Today
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
