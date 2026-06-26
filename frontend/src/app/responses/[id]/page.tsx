'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import API from '@/lib/api';
import { toast } from 'sonner';

interface Answer {
  fieldId: string;
  label: string;
  value: any;
}

interface Response {
  _id: string;
  answers: Answer[];
  createdAt: string;
}

export default function ResponsesPage() {
  const { id } = useParams();
  const router = useRouter();
  const [responses, setResponses] = useState<Response[]>([]);
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [formRes, responsesRes] = await Promise.all([
        API.get(`/forms/${id}`),
        API.get(`/forms/${id}/responses`),
      ]);
      setForm(formRes.data);
      setResponses(responsesRes.data);
    } catch (err) {
      toast.error('Failed to load responses');
    } finally {
      setLoading(false);
    }
  };

  const deleteResponse = async (responseId: string) => {
    if (!confirm('Delete this response?')) return;
    try {
      await API.delete(`/forms/${id}/responses/${responseId}`);
      setResponses(responses.filter(r => r._id !== responseId));
      toast.success('Response deleted!');
    } catch (err) {
      toast.error('Failed to delete response');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="text-gray-500 hover:text-gray-700"
          >
            ← Back
          </button>
          <h1 className="font-bold text-gray-900 text-lg">
            {form?.title} — Responses
          </h1>
        </div>
        <span className="text-sm text-gray-500">
          {responses.length} total responses
        </span>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {responses.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-gray-700">No responses yet</h3>
            <p className="text-gray-400 mt-2">Share your form link to start collecting responses!</p>
            {form?.isPublished && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/f/${id}`);
                  toast.success('Link copied!');
                }}
                className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-medium transition"
              >
                🔗 Copy Form Link
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {responses.map((response, index) => (
              <div key={response._id} className="bg-white rounded-xl border shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-semibold text-gray-700">
                    Response #{index + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">
                      {new Date(response.createdAt).toLocaleString()}
                    </span>
                    <button
                      onClick={() => deleteResponse(response._id)}
                      className="text-red-400 hover:text-red-600 text-sm"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {response.answers.map((answer, i) => (
                    <div key={i} className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs font-medium text-gray-500 mb-1">
                        {answer.label}
                      </p>
                      <p className="text-sm text-gray-800">
                        {Array.isArray(answer.value)
                          ? answer.value.join(', ')
                          : answer.value || '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}