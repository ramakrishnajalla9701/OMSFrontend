/**
 * Date formatting utility functions for the application
 */

export const dateUtils = {
  /**
   * Format date to YYYY-MM-DD format (suitable for HTML date inputs)
   */
  formatForInput: (date: string | Date): string => {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * Format date to readable format (e.g., "Mar 5, 2026")
   */
  formatForDisplay: (date: string | Date): string => {
    if (!date) return '';
    const d = new Date(date);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(d);
  },

  /**
   * Format date to full format (e.g., "March 5, 2026")
   */
  formatFull: (date: string | Date): string => {
    if (!date) return '';
    const d = new Date(date);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(d);
  },

  /**
   * Format date and time (e.g., "Mar 5, 2026 10:30 AM")
   */
  formatDateTime: (date: string | Date): string => {
    if (!date) return '';
    const d = new Date(date);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  },

  /**
   * Get date input value (ISO format YYYY-MM-DD)
   */
  getInputValue: (date: string | Date): string => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  },
};
