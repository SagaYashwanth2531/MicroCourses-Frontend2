import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

const AdminCreators = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/creator-applications');
      setApplications(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const approveCreator = async (id) => {
    try {
      await api.put(`/admin/creator-applications/${id}`);
      fetchApplications();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to approve creator');
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Creator Applications</h1>
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
            No pending applications
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app._id} className="bg-white rounded-lg shadow p-6 flex items-center justify-between">
                <div>
                  <p className="font-bold">{app.email}</p>
                  <p className="text-sm text-gray-600">Role: {app.role}</p>
                </div>
                <button
                  onClick={() => approveCreator(app._id)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Approve
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminCreators;


