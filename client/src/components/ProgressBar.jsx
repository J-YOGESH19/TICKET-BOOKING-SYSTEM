import React from 'react';
import './ProgressBar.css';

const ProgressBar = ({ total, available }) => {
  const sold = total - available;
  const percentage = total > 0 ? (sold / total) * 100 : 0;
  
  let colorClass = 'progress-green';
  if (percentage >= 50 && percentage < 80) colorClass = 'progress-yellow';
  if (percentage >= 80) colorClass = 'progress-red';

  return (
    <div className="progress-container">
      <div className="progress-header">
        <span className="progress-text">{sold} / {total} Sold</span>
        <span className="progress-text">{Math.round(percentage)}%</span>
      </div>
      <div className="progress-bar-bg">
        <div 
          className={`progress-bar-fill ${colorClass}`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;
