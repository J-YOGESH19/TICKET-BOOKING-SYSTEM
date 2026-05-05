import React, { useState, useEffect } from 'react';
import './CountdownTimer.css';

const CountdownTimer = ({ date, time }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    // Attempt to combine date and time. Fallback to generic parsing if timezone is rough
    const eventDateTimeString = `${date.split('T')[0]}T${time}`;
    const targetDate = new Date(eventDateTimeString).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0 });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000); // update every minute

    return () => clearInterval(interval);
  }, [date, time]);

  return (
    <div className="countdown-container">
      <span className="countdown-label">Starts in:</span>
      <div className="countdown-chips">
        <div className="countdown-chip">{timeLeft.days}d</div>
        <div className="countdown-chip">{timeLeft.hours}h</div>
        <div className="countdown-chip">{timeLeft.minutes}m</div>
      </div>
    </div>
  );
};

export default CountdownTimer;
