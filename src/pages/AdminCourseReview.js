import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

const AdminCourseReview = () => {
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, [filter]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/courses?status=${filter}`);
      setCourses(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const updateCourseStatus = async (id, status) => {
    try {
      await api.put(`/admin/courses/${id}/status`, { status });
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const map = {
      draft: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
      published: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return map[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-4xl font-bold">Review Courses</h1>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border rounded"
          >
            <option value="pending">Pending</option>
            <option value="published">Published</option>
            <option value="rejected">Rejected</option>
            <option value="all">All</option>
          </select>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : courses.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
            No {filter} courses found
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => (
              <div key={course._id} className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                    <p className="text-gray-600 mb-2">{course.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>By {course.creator?.email}</span>
                      <span>{course.lessons?.length || 0} lessons</span>
                      <span className={`px-3 py-1 rounded ${getStatusColor(course.status)}`}>
                        {course.status}
                      </span>
                    </div>
                  </div>

                  {course.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateCourseStatus(course._id, 'published')}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateCourseStatus(course._id, 'rejected')}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {selectedCourse === course._id && course.lessons && (
                  <div className="mt-4 border-t pt-4">
                    <h4 className="font-bold mb-2">Course Content:</h4>
                    <div className="space-y-2">
                      {course.lessons.map((lesson, index) => (
                        <div key={lesson._id} className="bg-gray-50 p-3 rounded">
                          <p className="font-semibold">
                            {index + 1}. {lesson.title}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {lesson.content.substring(0, 100)}...
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setSelectedCourse(selectedCourse === course._id ? null : course._id)}
                  className="text-primary-600 text-sm hover:underline mt-2"
                >
                  {selectedCourse === course._id ? 'Hide' : 'View'} Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminCourseReview;
