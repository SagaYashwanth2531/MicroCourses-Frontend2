import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    pendingCourses: 0,
    pendingCreators: 0,
    publishedCourses: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [coursesRes, creatorsRes, publishedRes] = await Promise.all([
        api.get('/admin/courses?status=pending&limit=1'),
        api.get('/admin/creator-applications?limit=1'),
        api.get('/admin/courses?status=published&limit=1')
      ]);

      setStats({
        pendingCourses: coursesRes.data.pagination.total,
        pendingCreators: creatorsRes.data.pagination.total,
        publishedCourses: publishedRes.data.pagination.total
      });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Layout><div className="text-center py-12">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-600">Pending Courses</h3>
              <span className="text-3xl">📚</span>
            </div>
            <p className="text-4xl font-bold text-primary-600">{stats.pendingCourses}</p>
            <Link to="/admin/review/courses" className="text-primary-600 text-sm hover:underline mt-2 block">
              Review courses →
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-600">Creator Applications</h3>
              <span className="text-3xl">👥</span>
            </div>
            <p className="text-4xl font-bold text-yellow-600">{stats.pendingCreators}</p>
            <Link to="/admin/creators" className="text-primary-600 text-sm hover:underline mt-2 block">
              Review applications →
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-600">Published Courses</h3>
              <span className="text-3xl">✅</span>
            </div>
            <p className="text-4xl font-bold text-green-600">{stats.publishedCourses}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/admin/review/courses"
              className="block bg-primary-50 hover:bg-primary-100 p-4 rounded-lg transition"
            >
              <h3 className="font-bold text-primary-800">Review Pending Courses</h3>
              <p className="text-sm text-gray-600">Approve or reject course submissions</p>
            </Link>
            
            <Link
              to="/admin/creators"
              className="block bg-yellow-50 hover:bg-yellow-100 p-4 rounded-lg transition"
            >
              <h3 className="font-bold text-yellow-800">Manage Creator Applications</h3>
              <p className="text-sm text-gray-600">Approve creators to enable course creation</p>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;