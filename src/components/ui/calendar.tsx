// src/components/ui/calendar.tsx
'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CalendarProps {
  mode?: 'single';
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  initialFocus?: boolean;
  disabled?: (date: Date) => boolean;
}

export function Calendar({
  mode = 'single',
  selected,
  onSelect,
  initialFocus,
  disabled
}: CalendarProps) {
  const [currentDate, setCurrentDate] = React.useState(new Date());
  const [focusedDate, setFocusedDate] = React.useState<Date>(selected || new Date());

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const monthNames = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const dayNames = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  const isDateDisabled = (date: Date) => {
    return disabled ? disabled(date) : false;
  };

  const handleDateSelect = (date: Date) => {
    if (isDateDisabled(date)) return;
    
    if (onSelect) {
      if (selected && isSameDay(selected, date)) {
        onSelect(undefined);
      } else {
        onSelect(date);
      }
    }
  };

  const renderDays = () => {
    const days = [];
    const today = new Date();

    // الأيام الفارغة في بداية الشهر
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="h-9" />);
    }

    // أيام الشهر
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const isSelected = selected && isSameDay(selected, date);
      const isToday = isSameDay(date, today);
      const isDisabled = isDateDisabled(date);

      days.push(
        <Button
          key={day}
          variant={isSelected ? "default" : "ghost"}
          className={cn(
            "h-9 w-9 p-0 font-normal",
            isSelected && "bg-primary text-primary-foreground",
            isToday && !isSelected && "bg-accent text-accent-foreground",
            isDisabled && "text-muted-foreground opacity-50 cursor-not-allowed",
            !isDisabled && !isSelected && "hover:bg-accent hover:text-accent-foreground"
          )}
          disabled={isDisabled}
          onClick={() => handleDateSelect(date)}
        >
          {day}
        </Button>
      );
    }

    return days;
  };

  return (
    <div className="p-3">
      {/* رأس التقويم */}
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="outline"
          className="h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
          onClick={goToPreviousMonth}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        
        <div className="text-sm font-medium">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </div>
        
        <Button
          variant="outline"
          className="h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
          onClick={goToNextMonth}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* أيام الأسبوع */}
      <div className="grid grid-cols-7 mb-2">
        {dayNames.map((day) => (
          <div
            key={day}
            className="h-9 w-9 flex items-center justify-center text-sm font-medium text-muted-foreground"
          >
            {day.charAt(0)}
          </div>
        ))}
      </div>

      {/* أيام الشهر */}
      <div className="grid grid-cols-7 gap-0">
        {renderDays()}
      </div>
    </div>
  );
}