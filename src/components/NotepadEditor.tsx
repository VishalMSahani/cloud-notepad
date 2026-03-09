import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Save, ArrowLeft } from 'lucide-react';

export default function NotepadEditor() {
  const navigate = useNavigate();
  const location = useLocation();
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.slug) {
      setSlug(location.state.slug);
    }
    if (location.state?.notepad) {
      const { notepad } = location.state;
      setSlug(notepad.slug);
      setTitle(notepad.title);
      setContent(notepad.content);
    }
  }, [location.state]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!slug.trim()) {
      setError('Slug is required');
      return;
    }

    if (!/^[a-z0-9-]+$/.test(slug)) {
      setError('Slug can only contain lowercase letters, numbers, and hyphens');
      return;
    }

    setSaving(true);

    const { data: existing } = await supabase
      .from('notepads')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (existing) {
      const { error: updateError } = await supabase
        .from('notepads')
        .update({
          title,
          content,
          updated_at: new Date().toISOString(),
        })
        .eq('slug', slug);

      if (updateError) {
        setError('Failed to update notepad');
        setSaving(false);
        return;
      }
    } else {
      const { error: insertError } = await supabase
        .from('notepads')
        .insert({
          slug,
          title,
          content,
        });

      if (insertError) {
        setError('Failed to create notepad');
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    navigate(`/${slug}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="bg-gray-800 text-white p-4">
            <h1 className="text-xl font-semibold">Add/Edit Notepad</h1>
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-6">
            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-2">
                URL Slug *
              </label>
              <input
                type="text"
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase())}
                placeholder="e.g., prac1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                This will be your notepad's URL: /{slug || 'your-slug'}
              </p>
            </div>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Title (optional)
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Code Snippet"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste your code or notes here..."
                rows={15}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-mono text-sm"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save size={20} />
                {saving ? 'Saving...' : 'Save Notepad'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors"
              >
                <ArrowLeft size={20} />
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
