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
  const [internshipDays, setInternshipDays] = useState<number>(0);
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

    const calculateInternshipDays = () => {
      const now = new Date();
      // Internship ends on July 13, 2026
      const endDate = new Date("2026-07-13T00:00:00");

      let count = 0;
      let currentDate = new Date(now);

      // Reset time for accurate day calculation
      currentDate.setHours(0, 0, 0, 0);

      // Loop until we reach the end date
      while (currentDate < endDate) {
        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1);

        // Check if it's a weekday (Monday=1, ..., Friday=5)
        const day = currentDate.getDay();
        if (day !== 0 && day !== 6) { // 0 is Sunday, 6 is Saturday
          count++;
        }
      }
      setInternshipDays(count);
    };

    calculateTime();
    calculateInternshipDays();
    const interval = setInterval(calculateTime, 1000);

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
          <p className="internship-title">🎓 Sisa Hari Magang</p>
          <div className="internship-counter">
            <span className="internship-value">{internshipDays}</span>
            <span className="internship-label">Hari Kerja (Weekdays)</span>
          </div>
          <p className="internship-date">Sampai 13 Juli 2026</p>
        </div>
      </div>
    </main>
  );
}
