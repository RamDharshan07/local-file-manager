import { useState } from 'react';

export default function FileForm({ onCreated }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('file');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await fetch('/api/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, type, createdAt: new Date() }),
    });
    setName('');
    setType('file');
    setLoading(false);
    if (onCreated) onCreated();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-whitish rounded-lg shadow p-4 flex flex-col gap-4 w-full max-w-md">
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={e => setName(e.target.value)}
        required
        className="p-2 rounded border border-darkish text-darkish"
      />
      <select
        value={type}
        onChange={e => setType(e.target.value)}
        className="p-2 rounded border border-darkish text-darkish"
      >
        <option value="file">File</option>
        <option value="folder">Folder</option>
      </select>
      <button
        type="submit"
        disabled={loading}
        className="bg-purplish text-white rounded p-2 font-semibold hover:bg-purple-700 transition"
      >
        {loading ? 'Adding...' : 'Add'}
      </button>
    </form>
  );
} 