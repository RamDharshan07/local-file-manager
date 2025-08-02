import { useEffect, useState } from 'react';

export default function FileList({ onRename, onDelete }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  useEffect(() => {
    fetch('/api/files')
      .then(res => res.json())
      .then(data => {
        setFiles(data);
        setLoading(false);
      });
  }, []);

  const startRenaming = (file) => {
    setRenamingId(file._id);
    setRenameValue(file.name);
  };

  const handleRename = async (file) => {
    if (renameValue.trim() && renameValue !== file.name) {
      await fetch('/api/files', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: file._id, name: renameValue }),
      });
      if (onRename) onRename();
    }
    setRenamingId(null);
    setRenameValue('');
  };

  if (loading) return <div className="text-whitish">Loading...</div>;

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 w-full">
      {files.map(file => (
        <div key={file._id} className="bg-whitish rounded-lg shadow p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            {renamingId === file._id ? (
              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleRename(file);
                }}
                className="flex items-center gap-2 w-full"
              >
                <input
                  autoFocus
                  value={renameValue}
                  onChange={e => setRenameValue(e.target.value)}
                  onBlur={() => handleRename(file)}
                  className="p-1 border border-darkish rounded text-darkish flex-1"
                />
                <button type="submit" className="text-purplish font-bold px-2">✔</button>
              </form>
            ) : (
              <span className="text-darkish font-semibold">{file.name}</span>
            )}
            <span className="text-xs px-2 py-1 rounded bg-purplish text-white">{file.type}</span>
          </div>
          <div className="flex gap-2 mt-2">
            <button onClick={() => startRenaming(file)} className="text-purplish hover:underline">Rename</button>
            <button onClick={() => onDelete(file)} className="text-red-500 hover:underline">Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
} 