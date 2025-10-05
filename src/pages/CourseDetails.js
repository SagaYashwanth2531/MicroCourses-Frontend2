import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    fetchCourseDetails();
    if (user?.role === 'learner') {
      checkEnrollment();
    }
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      const res = await api.get(`/courses/${id}`);
      setCourse(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch course');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const res = await api.get('/progress');
      const enrolled = res.data.data.find(e => e.course._id === id);
      setEnrollment(enrolled);
    } catch (err) {
      console.error('Check enrollment error:', err);
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    setError('');
    
    try {
      await api.post(`/enroll/${id}`, {}, {
        headers: {
          'Idempotency-Key': `enroll-${id}-${Date.now()}`
        }
      });
      setSuccess('Successfully enrolled! Redirecting...');
      setTimeout(() => {
        navigate(`/learn/${course.lessons[0]._id}`, { state: { courseId: id } });
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return <Layout><div className="text-center py-12">Loading...</div></Layout>;
  }

  if (!course) {
    return <Layout><div className="text-center py-12">Course not found</div></Layout>;
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} />}

        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">{course.title}</h1>
          <p className="text-gray-600 mb-6">{course.description}</p>
          
          <div className="flex items-center gap-4 mb-6">
            <span className="bg-primary-100 text-primary-800 px-4 py-2 rounded">
              {course.lessons?.length || 0} Lessons
            </span>
            <span className="text-gray-600">
              By {course.creator?.email}
            </span>
          </div>

          {user?.role === 'learner' && (
            enrollment ? (
              <div className="space-y-4">
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                  Enrolled - Progress: {enrollment.progress}%
                </div>
                <button
                  onClick={() => navigate(`/learn/${course.lessons[0]._id}`, { state: { courseId: id } })}
                  className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700"
                >
                  Continue Learning
                </button>
              </div>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {enrolling ? 'Enrolling...' : 'Enroll Now'}
              </button>
            )
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-4">Course Content</h2>
          <div className="space-y-3">
            {course.lessons?.map((lesson, index) => (
              <div key={lesson._id} className="border-l-4 border-primary-500 pl-4 py-2">
                <h3 className="font-semibold">
                  Lesson {index + 1}: {lesson.title}
                </h3>
                {lesson.duration > 0 && (
                  <span className="text-sm text-gray-500">{lesson.duration} minutes</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CourseDetails;