'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function Builder() {
  const { id } = useParams();
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [activeTab, setActiveTab] = useState<'preview' | 'react' | 'api' | 'sql'>('preview');
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);

  // Load project from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('heritage_projects');
    if (saved) {
      const projects = JSON.parse(saved);
      const found = projects.find((p: any) => p.id === id);
      if (found) {
        setProject(found);
        if (found.code) setGeneratedCode(found.code);
      } else {
        router.push('/dashboard');
      }
    } else {
      router.push('/dashboard');
    }
  }, [id, router]);

  const generate = async () => {
    if (!prompt.trim()) return;
    const userMsg = { role: 'user', content: prompt };
    setMessages(prev => [...prev, userMsg]);
    setPrompt('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });
      const data = await res.json();
      let code = data.react || '';
      code = code.replace(/^import\s+.*?;?\s*$/gm, '');
      code = code.replace(/^export\s+default\s+/gm, '');
      if (!code.includes('function App') && !code.includes('const App')) {
        code = `function App() { return (${code}); }`;
      }
      setGeneratedCode(code);
      setActiveTab('preview');
      setMessages(prev => [...prev, { role: 'assistant', content: '✅ Generated your app!' }]);

      // Save code to project
      if (project) {
        const saved = localStorage.getItem('heritage_projects');
        const projects = JSON.parse(saved || '[]');
        const updated = projects.map((p: any) => 
          p.id === id ? { ...p, code, updatedAt: new Date().toISOString() } : p
        );
        localStorage.setItem('heritage_projects', JSON.stringify(updated));
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Error generating code.' }]);
    } finally {
      setLoading(false);
    }
  };

  const previewHtml = generatedCode ? `
    <!DOCTYPE html>
    <html>
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <script src="https://unpkg.com/react@18.2.0/umd/react.development.js"></script>
        <script src="https://unpkg.com/react-dom@18.2.0/umd/react-dom.development.js"></script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
      </head>
      <body>
        <div id="root"></div>
        <div id="error" style="color:red; padding:1rem;"></div>
        <script type="text/babel">
          try {
            ${generatedCode}
            const root = ReactDOM.createRoot(document.getElementById('root'));
            root.render(React.createElement(App));
          } catch(err) {
            document.getElementById('error').innerText = 'Error: ' + err.message;
          }
        </script>
      </body>
    </html>
  ` : '<html><body><div style="padding:1rem;">Enter a prompt and click Generate</div></body></html>';

  if (!project) {
    return <div className="flex h-screen items-center justify-center bg-slate-950 text-white">Loading...</div>;
  }

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-white">
      {/* Header */}
      <div className="border-b border-slate-800 p-4 bg-slate-900/50 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <p className="text-sm text-slate-400">Build with AI</p>
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded text-sm"
        >
          Dashboard
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Chat */}
        <div className="w-1/2 border-r border-slate-800 flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-slate-500 mt-20">
                <p>Describe your app to start building</p>
                <p className="text-sm mt-2">Example: "Create a blue button"</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-xl px-4 py-2 ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-200'}`}>
                    {msg.content}
                  </div>
                </div>
              ))
            )}
            {loading && <div className="flex justify-start"><div className="bg-slate-800 rounded-xl px-4 py-2 text-slate-400 animate-pulse">AI is thinking...</div></div>}
          </div>
          <div className="border-t border-slate-800 p-4">
            <form onSubmit={(e) => { e.preventDefault(); generate(); }} className="flex gap-2">
              <input
                type="text"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2"
                placeholder="What do you want to build?"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={loading}
              />
              <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg disabled:opacity-50">
                Generate
              </button>
            </form>
          </div>
        </div>

        {/* Right Panel - Tabs */}
        <div className="w-1/2 flex flex-col">
          <div className="border-b border-slate-800 flex bg-slate-900/50">
            {(['preview', 'react', 'api', 'sql'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab ? 'border-b-2 border-blue-500 text-blue-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab === 'preview' ? 'Live Preview' : tab === 'react' ? 'React UI' : tab === 'api' ? 'API Route' : 'SQL Schema'}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-auto p-4">
            {activeTab === 'preview' ? (
              <iframe key={generatedCode} srcDoc={previewHtml} className="w-full h-full border-0 rounded" title="Preview" />
            ) : (
              <pre className="bg-slate-900 p-4 rounded-lg overflow-auto h-full text-sm font-mono whitespace-pre-wrap">
                {activeTab === 'react' ? generatedCode || '// No React code yet' : 
                 activeTab === 'api' ? '// API route will appear here' : 
                 '-- SQL schema will appear here'}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}