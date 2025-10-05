import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

const CreateCourse = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lessons, setLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState({
    title: '',
    content: '',
    videoUrl: '',
    duration: 0,
    transcript: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const addLesson = () => {
    if (!currentLesson.title || !currentLesson.content) {
      setError('Lesson title and content are required');
      return;
    }
    setLessons([...lessons, { ...currentLesson, orderIndex: lessons.length }]);
    setCurrentLesson({ title: '', content: '', videoUrl: '', duration: 0, transcript: '' });
    setSuccess('Lesson added!');
    setTimeout(() => setSuccess(''), 2000);
  };

  const removeLesson = (index) => {
    setLessons(lessons.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (lessons.length === 0) {
      setError('Please add at least one lesson');
      setLoading(false);
      return;
    }

    try {
      const courseRes = await api.post('/courses', { title, description }, {
        headers: { 'Idempotency-Key': `course-${Date.now()}` }
      });
      
      const courseId = courseRes.data.data._id;

      for (const lesson of lessons) {
        await api.post(`/courses/${courseId}/lessons`, lesson, {
          headers: { 'Idempotency-Key': `lesson-${courseId}-${lesson.orderIndex}-${Date.now()}` }
        });
      }

      await api.put(`/courses/${courseId}`, { status: 'pending' });

      setSuccess('Course created and submitted for review!');
      setTimeout(() => navigate('/creator/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Create New Course</h1>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Course Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Course Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter course title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={4}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Describe what students will learn"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">Add Lessons</h2>
            
            <div className="space-y-4 mb-6">
              <input
                type="text"
                value={currentLesson.title}
                onChange={(e) => setCurrentLesson({ ...currentLesson, title: e.target.value })}
                placeholder="Lesson title"
                className="w-full px-4 py-2 border rounded-lg"
              />
              
              <textarea
                value={currentLesson.content}
                onChange={(e) => setCurrentLesson({ ...currentLesson, content: e.target.value })}
                placeholder="Lesson content"
                rows={4}
                className="w-full px-4 py-2 border rounded-lg"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  value={currentLesson.videoUrl}
                  onChange={(e) => setCurrentLesson({ ...currentLesson, videoUrl: e.target.value })}
                  placeholder="Video URL (optional)"
                  className="px-4 py-2 border rounded-lg"
                />
                
                <input
                  type="number"
                  value={currentLesson.duration}
                  onChange={(e) => setCurrentLesson({ ...currentLesson, duration: parseInt(e.target.value) })}
                  placeholder="Duration (minutes)"
                  className="px-4 py-2 border rounded-lg"
                />
              </div>

              <button
                type="button"
                onClick={addLesson}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
              >
                + Add Lesson
              </button>
            </div>

            {lessons.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold">Lessons ({lessons.length})</h3>
                {lessons.map((lesson, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                    <span>{index + 1}. {lesson.title}</span>
                    <button
                      type="button"
                      onClick={() => removeLesson(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || lessons.length === 0}
            className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Course & Submit for Review'}
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default CreateCourse;