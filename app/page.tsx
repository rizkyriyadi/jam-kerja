"use client";

import { useState, useEffect } from "react";

type WorkStatus = "before" | "working" | "after";

interface TimeRemaining {
  hours: number;
  minutes: number;
  seconds: number;
}

export default function Home() {
  const [status, setStatus] = useState<WorkStatus>("working");
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  /* eslint-disable @typescript-eslint/no-unused-vars */
  const [internshipDays, setInternshipDays] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  /* eslint-enable @typescript-eslint/no-unused-vars */
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const calculateTime = () => {
      const now = new Date();

      // Get WIB time (UTC+7)
      const wibOffset = 7 * 60; // 7 hours in minutes
      const utcOffset = now.getTimezoneOffset(); // local offset in minutes
      const wibTime = new Date(now.getTime() + (wibOffset + utcOffset) * 60 * 1000);

      const currentHours = wibTime.getHours();
      const currentMinutes = wibTime.getMinutes();
      const currentSeconds = wibTime.getSeconds();

      // Work hours: 08:00 - 17:00 WIB
      const workStart = 8; // 08:00
      const workEnd = 17; // 17:00

      const currentTimeInSeconds =
        currentHours * 3600 + currentMinutes * 60 + currentSeconds;
      const workStartInSeconds = workStart * 3600;
      const workEndInSeconds = workEnd * 3600;

      if (currentTimeInSeconds < workStartInSeconds) {
        // Before work hours
        setStatus("before");
        const remainingSeconds = workStartInSeconds - currentTimeInSeconds;
        setTimeRemaining({
          hours: Math.floor(remainingSeconds / 3600),
          minutes: Math.floor((remainingSeconds % 3600) / 60),
          seconds: remainingSeconds % 60,
        });
      } else if (currentTimeInSeconds >= workEndInSeconds) {
        // After work hours
        setStatus("after");
        setTimeRemaining({ hours: 0, minutes: 0, seconds: 0 });
      } else {
        // During work hours
        setStatus("working");
        const remainingSeconds = workEndInSeconds - currentTimeInSeconds;
        setTimeRemaining({
          hours: Math.floor(remainingSeconds / 3600),
          minutes: Math.floor((remainingSeconds % 3600) / 60),
          seconds: remainingSeconds % 60,
        });
      }
    };

    const calculateInternshipWorkHours = () => {
      const now = new Date();
      // Internship ends on July 13, 2026 at 17:00:00
      const endDate = new Date("2026-07-13T17:00:00");

      // Constants for working hours
      const WORK_START = 8;
      const WORK_END = 17;
      const HOURS_PER_DAY = WORK_END - WORK_START; // 9 hours

      if (now >= endDate) {
        setInternshipDays({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      let totalSeconds = 0;
      let currentDate = new Date(now);

      // If current time is after work hours (e.g. 18:00), move to next day 08:00
      // If current time is before work hours (e.g. 05:00), move to today 08:00
      // If weekend, move to next Monday 08:00

      // Helper to check if date is weekend
      const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

      // 1. Calculate remaining seconds for TODAY (if applicable)
      if (!isWeekend(currentDate)) {
        const currentHour = currentDate.getHours();

        if (currentHour < WORK_START) {
          // Before work: Full day counts (9 hours)
          // We don't add strictly here, we just set pointer to 08:00 of today for the main loop?
          // Actually, let's treat today specially.
          currentDate.setHours(WORK_START, 0, 0, 0);
        } else if (currentHour >= WORK_END) {
          // After work: 0 hours for today. Move to tomorrow 08:00
          currentDate.setDate(currentDate.getDate() + 1);
          currentDate.setHours(WORK_START, 0, 0, 0);
        } else {
          // During work: Calculate remaining until 17:00
          const todayEnd = new Date(currentDate);
          todayEnd.setHours(WORK_END, 0, 0, 0);
          const diff = todayEnd.getTime() - currentDate.getTime();
          totalSeconds += Math.floor(diff / 1000);

          // Move to tomorrow 08:00 for the loop
          currentDate.setDate(currentDate.getDate() + 1);
          currentDate.setHours(WORK_START, 0, 0, 0);
        }
      } else {
        // If today is weekend, move cursor to next day until it's weekday
        while (isWeekend(currentDate)) {
          currentDate.setDate(currentDate.getDate() + 1);
        }
        currentDate.setHours(WORK_START, 0, 0, 0);
      }

      // 2. Loop for future full days
      // Create a temporary cursor to iterate days
      const tempCursor = new Date(currentDate);
      // Reset milliseconds to avoid drift
      tempCursor.setHours(WORK_START, 0, 0, 0);

      const endCursor = new Date(endDate);
      // We only care about date parts for the loop
      endCursor.setHours(WORK_START, 0, 0, 0);

      // While loop day by day
      while (tempCursor < endCursor) {
        if (!isWeekend(tempCursor)) {
          totalSeconds += HOURS_PER_DAY * 3600;
        }
        tempCursor.setDate(tempCursor.getDate() + 1);
      }

      // 3. Add remaining hours on the FINAL day (if the endCursor loop stops EXACTLY at start of End Date)
      // Actually, my logic above iterates full days until the start of the end date.
      // The `endDate` is 17:00. 
      // The `tempCursor` stops at `2026-07-13 08:00:00`.
      // So we need to add the working hours of the last day (08:00 to 17:00) which is 9 hours.
      // BUT, what if endDate is different? 
      // Let's refine: The loop goes until `tempCursor` date part >= `endDate` date part.

      // Let's verify the loop condition.
      // If `now` is `2026-07-12` (Sunday) -> next weekday is `2026-07-13` (Monday).
      // Logic adjusted:
      // Loop from `currentDate` (which is set to a future 08:00 start) up to `endDate`.
      // It's safer to just count WEEKDAYS between `currentDate` and `endDate` (exclusive of endDate), 
      // multiply by 9 hours.
      // Then handle `endDate` logic (08:00 to 17:00 = 9 hours).

      // Let's re-use the loop structure which is robust:
      // `tempCursor` is at 08:00 of the "next start".
      // We iterate until `tempCursor` Date > `endDate` Date? No.

      // Simplified:
      // `currentDate` is correctly set to the next "start of work day".
      // We iterate strictly while `currentDate` date object < `endDate`.
      // But wait, `endDate` includes time.

      while (tempCursor.getTime() < endDate.getTime()) {
        if (tempCursor.toDateString() === endDate.toDateString()) {
          // We are on the last day.
          // If endDate is 17:00, and we are at 08:00.
          // We add (17-8) = 9 hours.
          // Logic: Math.min(HOURS_PER_DAY * 3600, (endDate - tempCursor) / 1000) ??
          // Actually, since we know we work 08-17, let's just add the hours.
          // Since tempCursor is 08:00, and endDate is 17:00, difference is 9 hours.
          // If endDate varies, we'd calculate diff.
          const diff = endDate.getTime() - tempCursor.getTime();
          totalSeconds += Math.floor(diff / 1000);
          break; // Done
        }

        // Not the last day
        if (!isWeekend(tempCursor)) {
          totalSeconds += HOURS_PER_DAY * 3600;
        }

        tempCursor.setDate(tempCursor.getDate() + 1);
      }

      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setInternshipDays({
        days: 0, // Unused
        hours: hours,
        minutes: minutes,
        seconds: seconds
      });
    };

    calculateTime();
    calculateInternshipWorkHours();
    const interval = setInterval(() => {
      calculateTime();
      calculateInternshipWorkHours();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (value: number): string => {
    return value.toString().padStart(2, "0");
  };

  if (!mounted) {
    return (
      <main className="main-container">
        <div className="glass-card">
          <div className="status-label">Loading...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="main-container">
      <div className="glass-card">
        {status === "before" && (
          <>
            <div className="status-label">⏰ Belum Jam Kerja</div>
            <p className="not-started-title">Selamat Pagi! 🌅</p>
            <p className="not-started-subtitle">
              Nikmati waktu istirahatmu sebelum mulai kerja
            </p>
            <div className="countdown-timer">
              <div className="time-block">
                <span className="time-value">{formatTime(timeRemaining.hours)}</span>
                <span className="time-label">Jam</span>
              </div>
              <span className="time-separator">:</span>
              <div className="time-block">
                <span className="time-value">{formatTime(timeRemaining.minutes)}</span>
                <span className="time-label">Menit</span>
              </div>
              <span className="time-separator">:</span>
              <div className="time-block">
                <span className="time-value">{formatTime(timeRemaining.seconds)}</span>
                <span className="time-label">Detik</span>
              </div>
            </div>
            <p className="starts-in">Kerja dimulai pukul 08:00 WIB</p>
          </>
        )}

        {status === "working" && (
          <>
            <div className="status-label">💼 Sedang Jam Kerja</div>
            <p className="countdown-title">Waktu tersisa sampai pulang</p>
            <div className="countdown-timer">
              <div className="time-block">
                <span className="time-value">{formatTime(timeRemaining.hours)}</span>
                <span className="time-label">Jam</span>
              </div>
              <span className="time-separator">:</span>
              <div className="time-block">
                <span className="time-value">{formatTime(timeRemaining.minutes)}</span>
                <span className="time-label">Menit</span>
              </div>
              <span className="time-separator">:</span>
              <div className="time-block">
                <span className="time-value">{formatTime(timeRemaining.seconds)}</span>
                <span className="time-label">Detik</span>
              </div>
            </div>
            <div className="work-hours">
              <span className="work-hours-icon">🕐</span>
              <span>Jam kerja: 08:00 - 17:00 WIB</span>
            </div>
          </>
        )}

        {status === "after" && (
          <>
            <div className="celebration">🎉</div>
            <h1 className="celebration-title">Waktunya Pulang!</h1>
            <p className="celebration-subtitle">
              Selamat beristirahat, sampai jumpa besok! 👋
            </p>
            <div className="work-hours" style={{ marginTop: "30px" }}>
              <span className="work-hours-icon">🌙</span>
              <span>Kerja lagi besok pukul 08:00 WIB</span>
            </div>
          </>
        )}

        {/* Internship Countdown Section */}
        <div className="internship-section">
          <div className="divider"></div>
          <p className="internship-title">🎓 Total Jam Kerja Tersisa (Weekday)</p>

          <div className="internship-countdown-grid">
            <div className="internship-block">
              <span className="internship-value">{internshipDays.hours}</span>
              <span className="internship-label">Jam</span>
            </div>

            <div className="internship-block">
              <span className="internship-value small">{formatTime(internshipDays.minutes)}</span>
              <span className="internship-label">Menit</span>
            </div>

            <div className="internship-block">
              <span className="internship-value small">{formatTime(internshipDays.seconds)}</span>
              <span className="internship-label">Detik</span>
            </div>
          </div>

          <p className="internship-date">Sampai 13 Juli 2026 (Total 9 Jam/Hari)</p>
        </div>
      </div>
    </main>
  );
}
