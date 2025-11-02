import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ScoreGauge from '../components/ScoreGauge';
import DashboardCharts from '../components/DashboardCharts';
import ReportCard from '../components/ReportCard';
import { scoreAPI, reportAPI, uploadAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { 
  TrendingUp, 
  FileText, 
  Download, 
  Calculator, 
  Upload,
  DollarSign,
  CreditCard,
  Calendar,
  AlertCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scoreData, setScoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showCalculateForm, setShowCalculateForm] = useState(false);
  const [documents, setDocuments] = useState([]);
  
  const [formData, setFormData] = useState({
    monthlyIncome: '',
    existingEMIs: '',
    totalDebt: '',
    creditLimit: '',
    creditUsed: '',
    missedPayments: '',
    accountAge: '',
    recentInquiries: ''
  });

  useEffect(() => {
    fetchLatestScore();
    fetchDocuments();
  }, []);

  const fetchLatestScore = async () => {
    try {
      const response = await scoreAPI.getLatestScore();
      setScoreData(response.data.data);
    } catch (error) {
      console.error('Fetch score error:', error);
      // Don't show error if no score exists yet
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const response = await uploadAPI.getDocuments();
      setDocuments(response.data.data);
    } catch (error) {
      console.error('Fetch documents error:', error);
    }
  };

  const handleCalculateScore = async (e) => {
    e.preventDefault();
    setCalculating(true);

    try {
      const response = await scoreAPI.calculateScore(formData);
      setScoreData(response.data.data);
      setShowCalculateForm(false);
      toast.success('Credit score calculated successfully!');
    } catch (error) {
      console.error('Calculate error:', error);
      toast.error(error.response?.data?.message || 'Failed to calculate score');
    } finally {
      setCalculating(false);
    }
  };

  const handleAutoCalculate = async () => {
    if (documents.length === 0) {
      toast.error('Please upload documents first');
      navigate('/upload');
      return;
    }

    setCalculating(true);

    try {
      const response = await scoreAPI.autoCalculate();
      setScoreData(response.data.data);
      toast.success('Credit score calculated from your documents!');
    } catch (error) {
      console.error('Auto calculate error:', error);
      toast.error(error.response?.data?.message || 'Failed to auto-calculate score');
    } finally {
      setCalculating(false);
    }
  };

  const handleDownloadReport = async () => {
    if (!scoreData) {
      toast.error('Please calculate your credit score first');
      return;
    }

    setDownloading(true);

    try {
      const response = await reportAPI.generateReport();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `credit-report-${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download report');
    } finally {
      setDownloading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="mt-2 text-gray-600">
            Monitor your credit health and get personalized recommendations
          </p>
        </div>

        {/* No Score State */}
        {!scoreData && (
          <div className="bg-white rounded-lg shadow-md p-8 mb-8 text-center">
            <AlertCircle className="mx-auto h-16 w-16 text-yellow-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              No Credit Score Yet
            </h2>
            <p className="text-gray-600 mb-6">
              Upload your documents or enter your financial information to calculate your credit score
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => navigate('/upload')}
                className="flex items-center space-x-2 bg-primary-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 transition"
              >
                <Upload className="h-5 w-5" />
                <span>Upload Documents</span>
              </button>
              <button
                onClick={() => setShowCalculateForm(true)}
                className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition"
              >
                <Calculator className="h-5 w-5" />
                <span>Calculate Manually</span>
              </button>
              {documents.length > 0 && (
                <button
                  onClick={handleAutoCalculate}
                  disabled={calculating}
                  className="flex items-center space-x-2 bg-purple-600 text-white px-6 py-3 rounded-md hover:bg-purple-700 transition disabled:bg-gray-400"
                >
                  <TrendingUp className="h-5 w-5" />
                  <span>Auto Calculate</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Calculate Form Modal */}
        {showCalculateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Calculate Credit Score
              </h2>
              <form onSubmit={handleCalculateScore} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Monthly Income (₹) *
                    </label>
                    <input
                      type="number"
                      name="monthlyIncome"
                      required
                      value={formData.monthlyIncome}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="50000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Existing EMIs (₹)
                    </label>
                    <input
                      type="number"
                      name="existingEMIs"
                      value={formData.existingEMIs}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="10000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total Debt (₹)
                    </label>
                    <input
                      type="number"
                      name="totalDebt"
                      value={formData.totalDebt}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="150000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Credit Limit (₹) *
                    </label>
                    <input
                      type="number"
                      name="creditLimit"
                      required
                      value={formData.creditLimit}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="100000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Credit Used (₹)
                    </label>
                    <input
                      type="number"
                      name="creditUsed"
                      value={formData.creditUsed}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="30000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Missed Payments
                    </label>
                    <input
                      type="number"
                      name="missedPayments"
                      value={formData.missedPayments}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Age (months)
                    </label>
                    <input
                      type="number"
                      name="accountAge"
                      value={formData.accountAge}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="24"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Recent Inquiries
                    </label>
                    <input
                      type="number"
                      name="recentInquiries"
                      value={formData.recentInquiries}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="1"
                    />
                  </div>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    disabled={calculating}
                    className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition disabled:bg-gray-400"
                  >
                    {calculating ? 'Calculating...' : 'Calculate Score'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCalculateForm(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Score Display */}
        {scoreData && (
          <>
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
              <button
                onClick={() => navigate('/upload')}
                className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
              >
                <Upload className="h-5 w-5" />
                <span>Upload More Documents</span>
              </button>
              <button
                onClick={() => setShowCalculateForm(true)}
                className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
              >
                <Calculator className="h-5 w-5" />
                <span>Recalculate Score</span>
              </button>
              <button
                onClick={handleDownloadReport}
                disabled={downloading}
                className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition disabled:bg-gray-400"
              >
                <Download className="h-5 w-5" />
                <span>{downloading ? 'Downloading...' : 'Download Report'}</span>
              </button>
            </div>

            {/* Score Card */}
            <div className="bg-white rounded-lg shadow-md p-8 mb-8">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Your Credit Score
                </h2>
                <p className="text-gray-600">
                  Last updated: {new Date(scoreData.calculatedAt).toLocaleDateString()}
                </p>
              </div>
              <ScoreGauge score={scoreData.score} />
            </div>

            {/* Financial Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Monthly Income</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₹{scoreData.financialData.monthlyIncome.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <DollarSign className="h-10 w-10 text-green-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Credit Utilization</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {((scoreData.financialData.creditUsed / scoreData.financialData.creditLimit) * 100).toFixed(1)}%
                    </p>
                  </div>
                  <CreditCard className="h-10 w-10 text-blue-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Missed Payments</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {scoreData.financialData.missedPayments}
                    </p>
                  </div>
                  <AlertCircle className="h-10 w-10 text-red-600" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Account Age</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {scoreData.financialData.accountAge} mo
                    </p>
                  </div>
                  <Calendar className="h-10 w-10 text-purple-600" />
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="mb-8">
              <DashboardCharts scoreData={scoreData} />
            </div>

            {/* Recommendations */}
            {scoreData.recommendations && scoreData.recommendations.length > 0 && (
              <ReportCard recommendations={scoreData.recommendations} />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
