import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FileText, Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { supabase, Notepad } from '../lib/supabase';

export default function Home() {
  const navigate = useNavigate();
  const [slug, setSlug] = useState('');
  const [notepads, setNotepads] = useState<Notepad[]>([]);
  const [loadingNotepads, setLoadingNotepads] = useState(true);

  useEffect(() => {
    fetchNotepads();
  }, []);

  const fetchNotepads = async () => {
    setLoadingNotepads(true);
    const { data, error } = await supabase
      .from('notepads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching notepads:', error);
    } else {
      setNotepads(data || []);
    }
    setLoadingNotepads(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this notepad?')) return;
    const { error } = await supabase.from('notepads').delete().eq('id', id);
    if (error) {
      console.error('Error deleting notepad:', error);
    } else {
      setNotepads((prev) => prev.filter((np) => np.id !== id));
    }
  };

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    if (slug.trim()) {
      navigate(`/${slug.toLowerCase()}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <FileText size={48} className="text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Code Notepad</h1>
          <p className="text-gray-600 text-lg">
            Simple, accessible code snippets with unique URLs
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Access</h2>
          <form onSubmit={handleGo} className="flex gap-3">
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="Enter notepad name (e.g., prac1)"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Go
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Create New Notepad</h2>
          <p className="text-gray-600 mb-4">
            Start creating your own code snippet or note with a custom URL
          </p>
          <button
            onClick={() => navigate('/add')}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            <Plus size={20} />
            Create Notepad
          </button>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Each notepad gets its own URL: domain.com/your-name</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mt-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Notepads</h2>
          {loadingNotepads ? (
            <p className="text-gray-500">Loading...</p>
          ) : notepads.length === 0 ? (
            <p className="text-gray-500">No notepads created yet.</p>
          ) : (
            <div className="space-y-3">
              {notepads.map((np) => (
                <div
                  key={np.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">
                      {np.title || np.slug}
                    </h3>
                    <p className="text-sm text-gray-500">/{np.slug}</p>
                  </div>
                  <div className="flex gap-2 ml-4 shrink-0">
                    <Link
                      to={`/${np.slug}`}
                      className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                    >
                      <Eye size={16} />
                      View
                    </Link>
                    <Link
                      to="/add"
                      state={{ notepad: np }}
                      className="flex items-center gap-1.5 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm font-medium"
                    >
                      <Edit size={16} />
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(np.id)}
                      className="flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
