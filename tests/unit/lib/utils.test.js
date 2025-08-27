import {
  cn,
  formatDate,
  formatDateTime,
  formatTime,
  getRelativeTime,
  debounce,
  getInitials,
  truncate,
  isToday,
  isTomorrow,
  getStatusColor,
} from '@/lib/utils';

describe('Utils', () => {
  describe('cn', () => {
    it('should combine class names', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2');
    });

    it('should handle conditional classes', () => {
      expect(cn('class1', false && 'class2', 'class3')).toBe('class1 class3');
    });
  });

  describe('formatDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2023-12-25T12:00:00Z');
      const formatted = formatDate(date);
      expect(formatted).toMatch(/25\/12\/2023/);
    });

    it('should handle string dates', () => {
      const formatted = formatDate('2023-12-25T12:00:00Z');
      expect(formatted).toMatch(/25\/12\/2023/);
    });

    it('should return empty string for null/undefined', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
    });
  });

  describe('formatDateTime', () => {
    it('should format date and time correctly', () => {
      const date = new Date('2023-12-25T10:30:00Z');
      const formatted = formatDateTime(date);
      expect(formatted).toMatch(/25\/12\/2023.*\d{2}:\d{2}/);
    });
  });

  describe('formatTime', () => {
    it('should format time correctly', () => {
      const date = new Date('2023-12-25T10:30:00Z');
      const formatted = formatTime(date);
      expect(formatted).toMatch(/\d{2}:\d{2}/);
    });
  });

  describe('getRelativeTime', () => {
    it('should return "agora mesmo" for recent dates', () => {
      const now = new Date();
      const recent = new Date(now.getTime() - 30 * 1000); // 30 seconds ago
      expect(getRelativeTime(recent)).toBe('agora mesmo');
    });

    it('should return minutes for dates within an hour', () => {
      const now = new Date();
      const minutes = new Date(now.getTime() - 5 * 60 * 1000); // 5 minutes ago
      expect(getRelativeTime(minutes)).toBe('5 minutos atrás');
    });

    it('should return hours for dates within a day', () => {
      const now = new Date();
      const hours = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago
      expect(getRelativeTime(hours)).toBe('2 horas atrás');
    });
  });

  describe('debounce', () => {
    jest.useFakeTimers();

    it('should debounce function calls', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      debouncedFn();
      debouncedFn();

      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);

      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    afterEach(() => {
      jest.clearAllTimers();
    });
  });

  describe('getInitials', () => {
    it('should return initials from name', () => {
      expect(getInitials('João Silva')).toBe('JS');
      expect(getInitials('Maria Santos Oliveira')).toBe('MS');
    });

    it('should handle single name', () => {
      expect(getInitials('João')).toBe('J');
    });

    it('should handle empty string', () => {
      expect(getInitials('')).toBe('');
      expect(getInitials(null)).toBe('');
    });
  });

  describe('truncate', () => {
    it('should truncate long text', () => {
      const text = 'This is a very long text that should be truncated';
      expect(truncate(text, 20)).toBe('This is a very long ...');
    });

    it('should not truncate short text', () => {
      const text = 'Short text';
      expect(truncate(text, 20)).toBe('Short text');
    });

    it('should handle null/undefined', () => {
      expect(truncate(null, 20)).toBe(null);
      expect(truncate(undefined, 20)).toBe(undefined);
    });
  });

  describe('isToday', () => {
    it('should return true for today', () => {
      const today = new Date();
      expect(isToday(today)).toBe(true);
    });

    it('should return false for other dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isToday(yesterday)).toBe(false);
    });

    it('should handle string dates', () => {
      const today = new Date().toISOString();
      expect(isToday(today)).toBe(true);
    });
  });

  describe('isTomorrow', () => {
    it('should return true for tomorrow', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isTomorrow(tomorrow)).toBe(true);
    });

    it('should return false for other dates', () => {
      const today = new Date();
      expect(isTomorrow(today)).toBe(false);
    });
  });

  describe('getStatusColor', () => {
    it('should return correct colors for booking statuses', () => {
      expect(getStatusColor('confirmed')).toContain('green');
      expect(getStatusColor('pending')).toContain('yellow');
      expect(getStatusColor('cancelled')).toContain('red');
      expect(getStatusColor('completed')).toContain('blue');
    });

    it('should return correct colors for issue statuses', () => {
      expect(getStatusColor('open')).toContain('red');
      expect(getStatusColor('in_progress')).toContain('yellow');
      expect(getStatusColor('resolved')).toContain('green');
      expect(getStatusColor('closed')).toContain('gray');
    });

    it('should return default color for unknown status', () => {
      expect(getStatusColor('unknown')).toContain('gray');
    });
  });
});

