import React from 'react';
import { Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

interface DateTimePickerProps {
  value: Date;
  mode: 'date' | 'time' | 'datetime';
  onChange: (event: any, selectedDate?: Date) => void;
  display?: 'default' | 'spinner' | 'compact' | 'inline';
  minimumDate?: Date;
  maximumDate?: Date;
  style?: any;
}

const WebDateTimePicker = ({
  value,
  mode,
  onChange,
  display = 'default',
  minimumDate,
  maximumDate,
  style,
}: DateTimePickerProps) => {
  const inputType = mode === 'time' ? 'time' : 'date';
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.value;
    if (selected) {
      const date = new Date(selected);
      // For time-only inputs, we need to preserve the date part
      if (mode === 'time') {
        const [hours, minutes] = selected.split(':');
        const newDate = new Date(value);
        newDate.setHours(parseInt(hours, 10), parseInt(minutes, 10));
        onChange({ type: 'set' }, newDate);
      } else {
        onChange({ type: 'set' }, date);
      }
    }
  };

  const formatDateForInput = (date: Date) => {
    if (mode === 'time') {
      return date.toTimeString().substring(0, 5);
    }
    return date.toISOString().split('T')[0];
  };

  return (
    <input
      type={inputType}
      value={formatDateForInput(value)}
      onChange={handleChange}
      style={{
        padding: '10px',
        borderRadius: 4,
        border: '1px solid #ccc',
        fontSize: '16px',
        ...style,
      }}
      min={minimumDate ? formatDateForInput(minimumDate) : undefined}
      max={maximumDate ? formatDateForInput(maximumDate) : undefined}
    />
  );
};

export const PlatformDateTimePicker = (props: DateTimePickerProps) => {
  if (Platform.OS === 'web') {
    return <WebDateTimePicker {...props} />;
  }
  
  return (
    <DateTimePicker
      value={props.value}
      mode={props.mode}
      display={props.display || 'default'}
      onChange={props.onChange}
      minimumDate={props.minimumDate}
      maximumDate={props.maximumDate}
      style={props.style}
    />
  );
};

export default PlatformDateTimePicker;
