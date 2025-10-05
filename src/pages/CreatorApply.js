import React from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import Alert from '../components/Alert';

const CreatorApply = () => {
  const { user, loadUser } = useAuth();

  if (!user || user.role !== 'creator') {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto text-center">
          <Alert type="error" message="You must register as a creator to access this page" />
        </div>
      </Layout>
    );
  }

  if (user.approvedCreator) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <Alert type="success" message="Your creator account is already approved!" />
          <div className="text-center mt-4">
            <a href="/creator/dashboard" className="text-primary-600 hover:underline">
              Go to Creator Dashboard
            </a>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold mb-6">Creator Application</h1>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <h2 className="font-bold text-lg mb-2">⏳ Application Pending</h2>
            <p className="text-gray-700 mb-4">
              Your creator application has been submitted and is waiting for admin approval.
            </p>
            <p className="text-sm text-gray-600">
              You will be able to create courses once an administrator approves your account.
              Please check back later or contact support if you have questions.
            </p>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-bold mb-3">What happens next?</h3>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Admin will review your application</li>
              <li>Once approved, you can create courses</li>
              <li>Your courses will need admin approval before publishing</li>
              <li>After approval, learners can enroll in your courses</li>
            </ol>
          </div>

          <button
            onClick={() => loadUser()}
            className="mt-6 bg-primary-600 text-white px-6 py-2 rounded hover:bg-primary-700"
          >
            Refresh Status
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default CreatorApply;