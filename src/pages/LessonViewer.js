import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

const LessonViewer = () => {
  const { lessonId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const courseId = location.state?.courseId;
  
  const [course, setCourse] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (courseId) {
      fetchData();
    }
  }, [courseId, lessonId]);

  const fetchData = async () => {
    try {
      const [courseRes, enrollmentRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get('/progress')
      ]);
      
      setCourse(courseRes.data.data);
      const enrolled = enrollmentRes.data.data.find(e => e.course._id === courseId);
      setEnrollment(enrolled);
      
      const lesson = courseRes.data.data.lessons.find(l => l._id === lessonId);
      setCurrentLesson(lesson);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load lesson');
    } finally {
      setLoading(false);
    }
  };

  const markComplete = async () => {
    try {
      await api.put(`/progress/${lessonId}`, { courseId });
      setSuccess('Lesson marked as complete!');
      fetchData();
      
      setTimeout(() => {
        const currentIndex = course.lessons.findIndex(l => l._id === lessonId);
        if (currentIndex < course.lessons.length - 1) {
          const nextLesson = course.lessons[currentIndex + 1];
          navigate(`/learn/${nextLesson._id}`, { state: { courseId } });
        } else {
          navigate('/progress');
        }
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to mark complete');
    }
  };

  const isCompleted = enrollment?.completedLessons?.includes(lessonId);

  if (loading) {
    return <Layout><div className="text-center py-12">Loading...</div></Layout>;
  }

  if (!currentLesson) {
    return <Layout><div className="text-center py-12">Lesson not found</div></Layout>;
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} />}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
              <h1 className="text-3xl font-bold mb-4">{currentLesson.title}</h1>
              
              {currentLesson.videoUrl && (
                <div className="mb-6 bg-gray-900 rounded-lg aspect-video flex items-center justify-center">
                  <p className="text-white">Video: {currentLesson.videoUrl}</p>
                </div>
              )}

              <div className="prose max-w-none">
                <div dangerouslySetInnerHTML={{ __html: currentLesson.content.replace(/\n/g, '<br />') }} />
              </div>

              {currentLesson.transcript && (
                <div className="mt-6 p-4 bg-gray-100 rounded-lg">
                  <h3 className="font-bold mb-2">Transcript</h3>
                  <p className="text-sm text-gray-700">{currentLesson.transcript}</p>
                </div>
              )}

              <div className="mt-8 flex gap-4">
                {!isCompleted && (
                  <button
                    onClick={markComplete}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
                  >
                    Mark as Complete
                  </button>
                )}
                {isCompleted && (
                  <div className="bg-green-100 text-green-800 px-6 py-3 rounded-lg">
                    ✓ Completed
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-4">Course Content</h2>
              
              <div className="mb-4">
                <div className="text-sm text-gray-600 mb-2">Progress</div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all"
                    style={{ width: `${enrollment?.progress || 0}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 mt-1">{enrollment?.progress || 0}%</p>
              </div>

              <div className="space-y-2">
                {course?.lessons?.map((lesson, index) => {
                  const completed = enrollment?.completedLessons?.includes(lesson._id);
                  const isCurrent = lesson._id === lessonId;
                  
                  return (
                    <button
                      key={lesson._id}
                      onClick={() => navigate(`/learn/${lesson._id}`, { state: { courseId } })}
                      className={`w-full text-left p-3 rounded-lg transition ${
                        isCurrent
                          ? 'bg-primary-100 border-2 border-primary-500'
                          : completed
                          ? 'bg-green-50 hover:bg-green-100'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {completed && <span className="text-green-600">✓</span>}
                        <span className="text-sm font-medium">
                          {index + 1}. {lesson.title}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default LessonViewer;