import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

const Progress = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [enrollRes, certRes] = await Promise.all([
        api.get('/progress'),
        api.get('/certificates')
      ]);
      setEnrollments(enrollRes.data.data);
      setCertificates(certRes.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch progress');
    } finally {
      setLoading(false);
    }
  };

  const generateCertificate = async (courseId) => {
    try {
      await api.post(`/certificate/${courseId}`, {}, {
        headers: {
          'Idempotency-Key': `cert-${courseId}-${Date.now()}`
        }
      });
      setSuccess('Certificate generated successfully!');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to generate certificate');
    }
  };

  if (loading) {
    return <Layout><div className="text-center py-12">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">My Learning Progress</h1>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4">Enrolled Courses</h2>
          
          {enrollments.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 mb-4">You haven't enrolled in any courses yet.</p>
              <Link to="/courses" className="text-primary-600 hover:underline">
                Browse available courses
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {enrollments.map((enrollment) => {
                const hasCertificate = certificates.some(c => c.course._id === enrollment.course._id);
                
                return (
                  <div key={enrollment._id} className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-bold mb-2">{enrollment.course.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">
                      {enrollment.course.description}
                    </p>

                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span className="font-semibold">{enrollment.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-primary-600 h-3 rounded-full transition-all"
                          style={{ width: `${enrollment.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {enrollment.completed ? (
                        <>
                          <div className="bg-green-100 text-green-800 px-4 py-2 rounded flex-1 text-center">
                            ✓ Completed
                          </div>
                          {!hasCertificate && (
                            <button
                              onClick={() => generateCertificate(enrollment.course._id)}
                              className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700"
                            >
                              Get Certificate
                            </button>
                          )}
                        </>
                      ) : (
                        <Link
                          to={`/courses/${enrollment.course._id}`}
                          className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 text-center flex-1"
                        >
                          Continue Learning
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">My Certificates</h2>
          
          {certificates.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
              Complete courses to earn certificates
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certificates.map((cert) => (
                <div key={cert._id} className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg shadow-lg p-6 border-2 border-primary-300">
                  <div className="text-center">
                    <div className="text-4xl mb-2">🏆</div>
                    <h3 className="text-xl font-bold mb-2">{cert.course.title}</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Issued on {new Date(cert.issuedAt).toLocaleDateString()}
                    </p>
                    <div className="bg-white p-3 rounded border border-primary-300">
                      <p className="text-xs text-gray-500 mb-1">Certificate Hash</p>
                      <p className="text-xs font-mono break-all">{cert.certificateHash}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Progress;