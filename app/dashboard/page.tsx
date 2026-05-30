'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Project {
  id: string;
  name: string;
  description: string;
  code: string;
  createdAt: string;
  updatedAt: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('heritage_projects');
    if (saved) {
      setProjects(JSON.parse(saved));
    }
  }, []);

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    
    const newProject: Project = {
      id: Date.now().toString(),
      name: newName,
      description: newDesc,
      code: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const updated = [newProject, ...projects];
    setProjects(updated);
    localStorage.setItem('heritage_projects', JSON.stringify(updated));
    setNewName('');
    setNewDesc('');
    router.push(`/builder/${newProject.id}`);
    setCreating(false);
  };

  const deleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    localStorage.setItem('heritage_projects', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Heritage Projects</h1>

        {/* Creation form */}
        <form onSubmit={createProject} className="bg-slate-800 rounded-xl p-4 mb-8 flex gap-3">
          <input
            type="text"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2"
            placeholder="Project name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <input
            type="text"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2"
            placeholder="Description (optional)"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
          <button
            type="submit"
            disabled={creating}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create'}
          </button>
        </form>

        {/* Project list */}
        {projects.length === 0 ? (
          <p className="text-slate-400 text-center py-12">No projects yet. Create one above.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div
                key={project.id}
                onClick={() => router.push(`/builder/${project.id}`)}
                className="bg-slate-800 rounded-xl p-5 cursor-pointer hover:bg-slate-700 transition group"
              >
                <div className="flex justify-between items-start">
                  <h3 className="text-xl font-semibold">{project.name}</h3>
                  <button
                    onClick={(e) => deleteProject(project.id, e)}
                    className="text-red-400 opacity-0 group-hover:opacity-100 transition"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-slate-400 text-sm mt-2">{project.description || 'No description'}</p>
                <p className="text-xs text-slate-500 mt-3">
                  {new Date(project.updatedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}