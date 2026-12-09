import { DeliveryZone } from "@/types/commerce";

export const WAREHOUSE_ORIGIN_PINCODE =
  process.env.WAREHOUSE_ORIGIN_PINCODE || "625001";
export const WAREHOUSE_ORIGIN_CITY = "Madurai";
export const WAREHOUSE_CUTOFF_HOUR_IST = 15; // 15:00 IST (3:00 PM), Mon–Sat

export const ZONE_TRANSIT_DAYS: Record<
  DeliveryZone,
  { min: number; max: number; label: string }
> = {
  LOCAL_TN: {
    min: 1,
    max: 2,
    label: "Tamil Nadu & Puducherry Priority",
  },
  SOUTH_METRO: {
    min: 2,
    max: 3,
    label: "South Metro Express",
  },
  METRO: {
    min: 3,
    max: 4,
    label: "National Metro Linehaul",
  },
  REST_OF_INDIA: {
    min: 4,
    max: 6,
    label: "Standard National Delivery",
  },
  REMOTE: {
    min: 6,
    max: 8,
    label: "Extended / Island Postal Zone",
  },
};

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

interface IstCalendarParts {
  year: number;
  month: number; // 0-indexed
  day: number;
  dayOfWeek: number; // 0 = Sun ... 6 = Sat
  hours: number;
  minutes: number;
}

function toIstParts(now: Date): IstCalendarParts {
  const istShifted = new Date(now.getTime() + IST_OFFSET_MS);
  return {
    year: istShifted.getUTCFullYear(),
    month: istShifted.getUTCMonth(),
    day: istShifted.getUTCDate(),
    dayOfWeek: istShifted.getUTCDay(),
    hours: istShifted.getUTCHours(),
    minutes: istShifted.getUTCMinutes(),
  };
}

function istNoonDate(year: number, month: number, day: number): Date {
  // 12:00 IST = 06:30 UTC
  return new Date(Date.UTC(year, month, day, 6, 30, 0));
}

function addCalendarDaysSkippingSundaysForDispatch(
  startUtcNoon: Date,
  addDays: number
): Date {
  const cursor = new Date(startUtcNoon.getTime());
  cursor.setUTCDate(cursor.getUTCDate() + addDays);
  // Skip Sunday (0) for warehouse dispatch
  while (toIstParts(cursor).dayOfWeek === 0) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return cursor;
}

function addTransitDays(dispatchUtcNoon: Date, transitDays: number): Date {
  const cursor = new Date(dispatchUtcNoon.getTime());
  let remaining = transitDays;
  while (remaining > 0) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    remaining -= 1;
  }
  // If final delivery day lands on Sunday for non-metro zones, courier delivers Monday
  return cursor;
}

export function formatShortIstDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(d);
}

export function formatIstDateTime(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export interface EddComputationResult {
  dispatchesToday: boolean;
  dispatchLabel: string;
  countdownLabel: string | null;
  cutoffTimeIst: string;
  originCity: string;
  originPincode: string;
  dispatchDateIso: string;
  eddStartIso: string;
  eddEndIso: string;
  formattedRange: string;
  fullPromiseLine: string;
  transitDaysMin: number;
  transitDaysMax: number;
}

/**
 * Cut-Off-Aware Dynamic EDD Algorithm (`Asia/Kolkata`, 15:00 IST Mon–Sat).
 */
export function calculateDynamicEdd(
  zone: DeliveryZone,
  referenceTime: Date = new Date()
): EddComputationResult {
  const ist = toIstParts(referenceTime);
  const todayNoon = istNoonDate(ist.year, ist.month, ist.day);

  const isWorkingDay = ist.dayOfWeek !== 0; // Mon (1) .. Sat (6)
  const minutesSinceMidnight = ist.hours * 60 + ist.minutes;
  const cutoffMinutes = WAREHOUSE_CUTOFF_HOUR_IST * 60;
  const isBeforeCutoff = minutesSinceMidnight < cutoffMinutes;

  const dispatchesToday = isWorkingDay && isBeforeCutoff;

  let dispatchDate: Date;
  let dispatchLabel: string;
  let countdownLabel: string | null = null;

  if (dispatchesToday) {
    dispatchDate = todayNoon;
    dispatchLabel = "Dispatches today";
    const minsLeft = Math.max(1, cutoffMinutes - minutesSinceMidnight);
    const hrs = Math.floor(minsLeft / 60);
    const mins = minsLeft % 60;
    countdownLabel =
      hrs > 0 ? `Order within ${hrs}h ${mins}m` : `Order within ${mins}m`;
  } else {
    dispatchDate = addCalendarDaysSkippingSundaysForDispatch(todayNoon, 1);
    const tomorrowCandidate = new Date(todayNoon.getTime() + 86400_000);
    const isTomorrow =
      toIstParts(dispatchDate).day === toIstParts(tomorrowCandidate).day &&
      toIstParts(dispatchDate).month === toIstParts(tomorrowCandidate).month;

    dispatchLabel = isTomorrow
      ? "Dispatches tomorrow"
      : `Dispatches ${formatShortIstDate(dispatchDate)}`;

    // Calculate countdown to next working day 15:00 IST cut-off
    const nextDispatchIst = toIstParts(dispatchDate);
    const nextCutoffUtc = new Date(
      Date.UTC(
        nextDispatchIst.year,
        nextDispatchIst.month,
        nextDispatchIst.day,
        WAREHOUSE_CUTOFF_HOUR_IST - 5,
        -30,
        0
      )
    );
    const diffMins = Math.max(
      1,
      Math.floor((nextCutoffUtc.getTime() - referenceTime.getTime()) / 60000)
    );
    if (diffMins <= 24 * 60) {
      const hrs = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      countdownLabel = `Order within ${hrs}h ${mins}m`;
    }
  }

  const transit = ZONE_TRANSIT_DAYS[zone];
  const eddStart = addTransitDays(dispatchDate, transit.min);
  const eddEnd = addTransitDays(dispatchDate, transit.max);

  const startStr = formatShortIstDate(eddStart);
  const endStr = formatShortIstDate(eddEnd);
  const formattedRange =
    startStr === endStr ? startStr : `${startStr} – ${endStr}`;

  const prefix = countdownLabel ? `${countdownLabel} · ` : `${dispatchLabel} · `;
  const fullPromiseLine = `${prefix}Dispatching from ${WAREHOUSE_ORIGIN_CITY} · Estimated delivery by ${formattedRange}`;

  return {
    dispatchesToday,
    dispatchLabel,
    countdownLabel,
    cutoffTimeIst: "3:00 PM IST",
    originCity: WAREHOUSE_ORIGIN_CITY,
    originPincode: WAREHOUSE_ORIGIN_PINCODE,
    dispatchDateIso: dispatchDate.toISOString(),
    eddStartIso: eddStart.toISOString(),
    eddEndIso: eddEnd.toISOString(),
    formattedRange,
    fullPromiseLine,
    transitDaysMin: transit.min,
    transitDaysMax: transit.max,
  };
}
