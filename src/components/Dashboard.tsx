import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { VideoProject } from '../types';
import { Plus, Video, FileText, CheckCircle2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import VideoPlayer from './VideoPlayer';

export default function Dashboard({ onCreateNew }: { onCreateNew: () => void }) {
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'projects'),
      where('uid', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projs: VideoProject[] = [];
      snapshot.forEach((doc) => {
        projs.push({ id: doc.id, ...doc.data() } as VideoProject);
      });
      setProjects(projs);
      setLoading(false);
    }, (err) => {
      console.error(err);
      setError(err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100">Your Videos</h1>
          <p className="text-zinc-400 mt-1">Manage and review your generated videos.</p>
        </div>
        <button
          onClick={onCreateNew}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Video
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-zinc-500 text-center py-12">Loading your projects...</div>
      ) : projects.length === 0 ? (
        <div className="text-center py-24 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
          <Video className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-zinc-300 mb-2">No videos yet</h3>
          <p className="text-zinc-500 mb-6 max-w-sm mx-auto">Upload an image and describe what you want to create your first AI video.</p>
          <button
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-5 py-2.5 rounded-xl font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Video
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-video bg-zinc-950 relative group overflow-hidden">
                <VideoPlayer uri={project.videoUri} />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-xs text-zinc-500 mb-3 font-mono">
                  {new Date(project.createdAt).toLocaleDateString()}
                </div>
                
                {project.userIntent && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <FileText className="w-3 h-3" /> Intent
                    </h4>
                    <p className="text-sm text-zinc-300 line-clamp-2">{project.userIntent}</p>
                  </div>
                )}
                
                {project.reviewFeedback && (
                  <div className="mt-auto pt-4 border-t border-zinc-800/50">
                    <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> AI Review
                    </h4>
                    <div className="text-sm text-zinc-400 line-clamp-3 prose prose-invert prose-sm">
                      <ReactMarkdown>{project.reviewFeedback}</ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
