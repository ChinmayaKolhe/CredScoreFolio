import React from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const ScoreGauge = ({ score }) => {
  const percentage = (score / 850) * 100;

  // Color transitions from red → yellow → green
  const getColor = (p) => {
    if (p < 40) return '#ef4444'; // red
    if (p < 70) return '#facc15'; // yellow
    return '#22c55e'; // green
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div style={{ width: 220, height: 220 }}>
        <CircularProgressbar
          value={percentage}
          text={`${score}`}
          styles={buildStyles({
            pathColor: getColor(percentage),
            textColor: '#111827',
            trailColor: '#e5e7eb',
            strokeLinecap: 'round',
            textSize: '24px',
            pathTransitionDuration: 0.8,
            pathTransition: 'stroke-dashoffset 0.8s ease 0s',
          })}
        />
      </div>
      <p className="mt-4 text-lg font-semibold text-green-600">
        {score >= 750 ? 'Excellent' : score >= 650 ? 'Good' : 'Needs Improvement'}
      </p>
    </div>
  );
};

export default ScoreGauge;
