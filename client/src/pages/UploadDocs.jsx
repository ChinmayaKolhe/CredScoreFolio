import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUploader from '../components/FileUploader';
import { uploadAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { FileText, Trash2, CheckCircle, Clock, XCircle } from 'lucide-react';

const UploadDocs = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await uploadAPI.getDocuments();
      setDocuments(response.data.data);
    } catch (error) {
      console.error('Fetch documents error:', error);
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = (newDocument) => {
    setDocuments([newDocument, ...documents]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await uploadAPI.deleteDocument(id);
      setDocuments(documents.filter(doc => doc._id !== id));
      toast.success('Document deleted successfully');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete document');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'processed':
        return <CheckCircle className="h-5 w-5 text-blue-600" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'processed':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Upload Documents</h1>
          <p className="mt-2 text-gray-600">
            Upload your financial documents to calculate your credit score
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-1">
            <FileUploader onUploadSuccess={handleUploadSuccess} />
            
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">
                Required Documents:
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• PAN Card</li>
                <li>• Aadhaar Card</li>
                <li>• Salary Slips (Last 3 months)</li>
                <li>• Bank Statements (Last 6 months)</li>
              </ul>
            </div>

            <button
              onClick={() => navigate('/dashboard')}
              className="mt-4 w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition"
            >
              Continue to Dashboard
            </button>
          </div>

          {/* Documents List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Uploaded Documents ({documents.length})
              </h2>

              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
              ) : documents.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-gray-600">No documents uploaded yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {documents.map((doc) => (
                    <div
                      key={doc._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          <FileText className="h-6 w-6 text-primary-600 flex-shrink-0 mt-1" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <h3 className="text-sm font-semibold text-gray-900">
                                {doc.documentType}
                              </h3>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(doc.status)}`}>
                                {doc.status}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 truncate">
                              {doc.fileName}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}
                            </p>
                            {doc.extractedData && doc.extractedData.monthlySalary && (
                              <p className="text-xs text-green-600 mt-1">
                                ✓ Salary detected: ₹{doc.extractedData.monthlySalary.toLocaleString('en-IN')}
                              </p>
                            )}
                            {doc.extractedData && doc.extractedData.accountBalance && (
                              <p className="text-xs text-green-600 mt-1">
                                ✓ Balance: ₹{doc.extractedData.accountBalance.toLocaleString('en-IN')}
                              </p>
                            )}
                            {doc.extractedData && doc.extractedData.panNumber && (
                              <p className="text-xs text-green-600 mt-1">
                                ✓ PAN: {doc.extractedData.panNumber}
                              </p>
                            )}
                            {doc.extractedData && doc.extractedData.aadhaarNumber && (
                              <p className="text-xs text-green-600 mt-1">
                                ✓ Aadhaar: {doc.extractedData.aadhaarNumber.substring(0, 4)}****
                              </p>
                            )}
                            {doc.extractedData && doc.extractedData.error && (
                              <p className="text-xs text-red-600 mt-1">
                                ⚠ {doc.extractedData.message || 'Failed to extract data'}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          {getStatusIcon(doc.status)}
                          <button
                            onClick={() => handleDelete(doc._id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadDocs;
