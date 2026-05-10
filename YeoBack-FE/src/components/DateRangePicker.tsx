import React, { useState, useRef, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
import type { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import 'react-day-picker/src/style.css';

interface Props {
  range: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
}

const DateRangePicker = ({ range, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const label = range?.from
    ? range.to
      ? `${format(range.from, 'yy.MM.dd')} ~ ${format(range.to, 'yy.MM.dd')}`
      : format(range.from, 'yy.MM.dd')
    : '날짜 선택';

  return (
    <div ref={ref} className="relative flex items-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="font-gaegu text-xl text-gray-700 bg-transparent outline-none cursor-pointer whitespace-nowrap"
      >
        {label}
      </button>

      {open && (
        <div className="absolute top-12 left-0 z-50 bg-white rounded-2xl shadow-xl border border-gray-200 p-2">
          <DayPicker
            mode="range"
            selected={range}
            onSelect={(r) => {
              onChange(r);
              if (r?.from && r?.to) setOpen(false);
            }}
            locale={ko}
            numberOfMonths={2}
            classNames={{
              months: 'flex gap-6',
              month: 'flex flex-col gap-2',
              caption: 'flex justify-between items-center px-2 py-1',
              caption_label: 'font-gaegu text-lg text-gray-800',
              nav: 'flex items-center gap-1',
              nav_button: 'p-1 rounded-full hover:bg-gray-100 text-gray-600',
              table: 'w-full border-collapse',
              head_row: 'flex',
              head_cell: 'w-9 text-center font-gaegu text-sm text-gray-400 py-1',
              row: 'flex',
              cell: 'w-9 h-9 text-center p-0',
              day: 'w-9 h-9 font-gaegu text-base rounded-full hover:bg-sky-100 transition-colors',
              day_selected: 'bg-gray-800 text-white hover:bg-gray-700',
              day_range_middle: 'bg-sky-100 rounded-none',
              day_range_start: 'bg-gray-800 text-white rounded-l-full',
              day_range_end: 'bg-gray-800 text-white rounded-r-full',
              day_today: 'font-bold text-sky-500',
              day_outside: 'text-gray-300',
              day_disabled: 'text-gray-200 cursor-not-allowed',
            }}
          />
          {range?.from && (
            <div className="flex justify-end px-2 pb-1">
              <button
                type="button"
                onClick={() => { onChange(undefined); }}
                className="font-gaegu text-sm text-gray-400 hover:text-gray-600"
              >
                초기화
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
