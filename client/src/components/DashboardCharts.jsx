import React from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const DashboardCharts = ({ scoreData }) => {
  if (!scoreData) return null;

  const { factors, financialData } = scoreData;

  // Score Factors Chart
  const factorsData = {
    labels: Object.keys(factors).map(key => 
      key.replace(/([A-Z])/g, ' $1').trim()
    ),
    datasets: [
      {
        label: 'Score',
        data: Object.values(factors).map(f => f.score),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1
      }
    ]
  };

  const factorsOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Credit Score Factors',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100
      }
    }
  };

  // Financial Overview Chart
  const financialChartData = {
    labels: ['Monthly Income', 'Existing EMIs', 'Total Debt', 'Credit Used'],
    datasets: [
      {
        label: 'Amount (₹)',
        data: [
          financialData.monthlyIncome,
          financialData.existingEMIs,
          financialData.totalDebt,
          financialData.creditUsed
        ],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)'
        ],
        borderColor: [
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(139, 92, 246, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const financialOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Financial Overview',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '₹' + value.toLocaleString('en-IN');
          }
        }
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Score Factors Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="h-80">
          <Bar data={factorsData} options={factorsOptions} />
        </div>
      </div>

      {/* Financial Overview Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="h-80">
          <Bar data={financialChartData} options={financialOptions} />
        </div>
      </div>
    </div>
  );
};

export default DashboardCharts;
