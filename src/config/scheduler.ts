/**
 * Scheduler Configuration
 * 
 * This file contains the single source of truth for the scheduling embed URL.
 * To switch to a different provider (Calendly, Cal.com, etc.), simply replace
 * the SCHEDULER_URL value. No other code changes should be necessary.
 */

export const SCHEDULER_URL = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ1-Wi26HU6Uvit8evDdjbSCH66NwzvTqNoovpgrudt_UDl8lK8Gx3oRCBVYw2gpe0Zgs_Vxzu78";

/**
 * Scheduler display configuration
 * Adjust these values if needed when switching providers
 */
export const SCHEDULER_CONFIG = {
  // Minimum heights for the scheduler iframe
  desktopMinHeight: 680,
  mobileMinHeight: 800,
  
  // Border radius for the iframe container
  borderRadius: 12,
} as const;
