import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, Notepad } from '../lib/supabase';
import { CreditCard as Edit, Copy, Check } from 'lucide-react';

export default function NotepadViewer() {
  const { slug } = useParams<{ slug: string }>();
  const [notepad, setNotepad] = useState<Notepad | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const contentRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (slug) {
      fetchNotepad(slug);
    }
  }, [slug]);

  useEffect(() => {
    const handleSelectAll = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'a' && contentRef.current) {
        e.preventDefault();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(contentRef.current);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    };
    document.addEventListener('keydown', handleSelectAll);
    return () => document.removeEventListener('keydown', handleSelectAll);
  }, []);

  const fetchNotepad = async (slug: string) => {
    setLoading(true);
    setNotFound(false);

    const { data, error } = await supabase
      .from('notepads')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      console.error('Error fetching notepad:', error);
    }

    if (!data) {
      setNotFound(true);
    } else {
      setNotepad(data);
    }

    setLoading(false);
  };

  const handleCopy = async () => {
    if (notepad?.content) {
      await navigator.clipboard.writeText(notepad.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Notepad not found</h2>
          <p className="text-gray-600 mb-6">This notepad doesn't exist yet.</p>
          <Link
            to="/add"
            state={{ slug }}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Edit size={20} />
            Create it now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-800 text-white p-4 flex justify-between items-center">
            <div>
              <h1 className="text-xl font-semibold">{notepad?.title || notepad?.slug}</h1>
              <p className="text-sm text-gray-400 mt-1">/{notepad?.slug}</p>
            </div>
            <button
              onClick={handleCopy}
              className={`flex items-center gap-3 px-6 py-3 text-lg font-semibold rounded-lg transition-colors ${
                copied
                  ? 'bg-green-600 text-white'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {copied ? <Check size={24} /> : <Copy size={24} />}
              {copied ? 'Copied!' : 'Copy Content'}
            </button>
          </div>
          <div className="p-6">
            <pre ref={contentRef} className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto font-mono text-sm leading-relaxed">
              {notepad?.content || 'No content yet'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
