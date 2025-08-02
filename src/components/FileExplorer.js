import { useState, useRef, useEffect } from 'react';

export default function FileExplorer() {
  const [items, setItems] = useState([]);
  const [currentFolderId, setCurrentFolderId] = useState('root');
  const [breadcrumbs, setBreadcrumbs] = useState([
    { id: 'root', name: 'Root' },
  ]);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalFile, setModalFile] = useState(null);
  const [modalContent, setModalContent] = useState(null);
  const fileInputRef = useRef();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/files?parentId=${currentFolderId}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        if (data.error) {
          console.error('API Error:', data.error);
          alert(`Error loading files: ${data.error}`);
        } else {
          setItems(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Fetch error:', err);
        alert(`Failed to load files: ${err.message}`);
        setLoading(false);
      });
  }, [currentFolderId]);

  const enterFolder = (folder) => {
    setCurrentFolderId(folder._id);
    setBreadcrumbs((prev) => [...prev, { id: folder._id, name: folder.name }]);
  };
  const goToBreadcrumb = (id, name) => {
    setCurrentFolderId(id);
    const idx = breadcrumbs.findIndex((b) => b.id === id);
    setBreadcrumbs(breadcrumbs.slice(0, idx + 1));
  };

  const handleNewFolder = async () => {
    let baseName = 'New Folder';
    let name = baseName;
    let count = 1;
    const siblingNames = items.filter(i => i.type === 'folder').map(i => i.name);
    while (siblingNames.includes(name)) {
      count++;
      name = `${baseName} (${count})`;
    }
    await fetch('/api/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, type: 'folder', parentId: currentFolderId, children: [], date: new Date().toISOString().slice(0, 10) }),
    });
    refresh();
  };

  // Upload File (real file)
  const handleUploadClick = () => {
    fileInputRef.current.click();
  };
  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const uploadData = await uploadRes.json();
      await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: uploadData.originalName,
          type: 'file',
          parentId: currentFolderId,
          size: `${Math.round(uploadData.size / 1024)} KB`,
          date: new Date().toISOString().slice(0, 10),
          url: uploadData.filePath,
          mimetype: uploadData.type,
        }),
      });
    }
    refresh();
    e.target.value = '';
  };

  // Inline Rename
  const startRenaming = (item) => {
    setRenamingId(item._id);
    setRenameValue(item.name);
  };
  const handleRename = async (item) => {
    if (renameValue.trim() && renameValue !== item.name) {
      await fetch('/api/files', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: item._id, name: renameValue.trim() }),
      });
      refresh();
    }
    setRenamingId(null);
    setRenameValue('');
  };

  // Delete
  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    await fetch('/api/files', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ _id: item._id, type: item.type }),
    });
    refresh();
  };

  // File click to view
  const handleFileClick = async (item) => {
    setModalFile(item);
    if (item.mimetype && item.mimetype.startsWith('image/')) {
      setModalContent(<img src={item.url} alt={item.name} className="max-h-[70vh] max-w-full mx-auto" />);
    } else if (item.mimetype === 'application/pdf') {
      setModalContent(<iframe src={item.url} title={item.name} className="w-full h-[70vh]" />);
    } else if (item.mimetype && item.mimetype.startsWith('text/')) {
      const res = await fetch(item.url);
      const text = await res.text();
      setModalContent(<pre className="p-4 bg-gray-100 rounded max-h-[70vh] overflow-auto">{text}</pre>);
    } else {
      setModalContent(<div className="p-4">Cannot preview this file. <a href={item.url} download className="text-purplish underline">Download</a></div>);
    }
  };
  const closeModal = () => {
    setModalFile(null);
    setModalContent(null);
  };

  const refresh = () => {
    setLoading(true);
    fetch(`/api/files?parentId=${currentFolderId}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        if (data.error) {
          console.error('API Error:', data.error);
          alert(`Error loading files: ${data.error}`);
        } else {
          setItems(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Fetch error:', err);
        alert(`Failed to load files: ${err.message}`);
        setLoading(false);
      });
  };

  return (
    <div className="w-full min-h-[80vh] bg-darkish p-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 mb-6 text-base font-medium">
        {breadcrumbs.map((crumb, idx) => (
          <span key={crumb.id}>
            <button
              className={`text-purplish font-semibold ${
                idx === breadcrumbs.length - 1 ? 'cursor-default' : 'hover:underline'
              }`}
              onClick={() => idx !== breadcrumbs.length - 1 && goToBreadcrumb(crumb.id, crumb.name)}
              disabled={idx === breadcrumbs.length - 1}
            >
              {crumb.name}
            </button>
            {idx < breadcrumbs.length - 1 && <span className="text-darkish">/</span>}
          </span>
        ))}
      </nav>

      {/* Actions */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={handleNewFolder}
          className="bg-black text-white border border-white px-5 py-2 rounded font-semibold shadow hover:bg-gray-900 focus:bg-gray-900 transition-all duration-150"
        >
          New Folder
        </button>
        <button
          onClick={handleUploadClick}
          className="bg-black text-white border border-white px-5 py-2 rounded font-semibold shadow hover:bg-gray-900 focus:bg-gray-900 transition-all duration-150"
        >
          Upload File
        </button>
        <input
          type="file"
          multiple
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Table view */}
      <div className="overflow-x-auto bg-whitish border border-gray-200 rounded-lg">
        <table className="min-w-full text-darkish text-sm">
          <thead>
            <tr className="bg-purplish text-whitish">
              <th className="py-2 px-4 text-left font-bold border-b border-gray-200">Name</th>
              <th className="py-2 px-4 text-left font-bold border-b border-gray-200">Type</th>
              <th className="py-2 px-4 text-left font-bold border-b border-gray-200">Size</th>
              <th className="py-2 px-4 text-left font-bold border-b border-gray-200">Date</th>
              <th className="py-2 px-4 text-left font-bold border-b border-gray-200">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-darkish/60 text-lg">
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-darkish/60 text-lg">
                  This folder is empty.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr
                  key={item._id}
                  className={
                    `border-b border-gray-200 group transition-all duration-150 ` +
                    `hover:bg-purplish/10 hover:shadow-xl hover:scale-[1.01] active:scale-100 cursor-pointer`
                  }
                >
                  <td className="py-2 px-4 font-medium">
                    {renamingId === item._id ? (
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          handleRename(item);
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          autoFocus
                          value={renameValue}
                          onChange={e => setRenameValue(e.target.value)}
                          onBlur={() => handleRename(item)}
                          className="p-1 border border-darkish rounded text-darkish flex-1"
                        />
                        <button type="submit" className="text-purplish font-bold px-2">✔</button>
                      </form>
                    ) : item.type === 'folder' ? (
                      <button className="text-purplish font-semibold hover:underline" onClick={() => enterFolder(item)}>
                        📁 {item.name}
                      </button>
                    ) : (
                      <button className="text-left text-darkish hover:underline" onClick={() => handleFileClick(item)}>
                        📄 {item.name}
                      </button>
                    )}
                  </td>
                  <td className="py-2 px-4 capitalize">{item.type}</td>
                  <td className="py-2 px-4">{item.size || '-'}</td>
                  <td className="py-2 px-4">{item.date || '-'}</td>
                  <td className="py-2 px-4 flex gap-2">
                    <button
                      onClick={() => startRenaming(item)}
                      className="text-purplish font-semibold opacity-80 group-hover:opacity-100 group-hover:underline group-hover:shadow group-hover:text-purplish transition"
                    >
                      Rename
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="text-red-500 font-semibold opacity-80 group-hover:opacity-100 group-hover:underline group-hover:shadow group-hover:text-red-600 transition"
                    >
                      Delete
                    </button>
                    {item.type === 'file' && <a href={item.url} download className="text-purplish hover:underline font-semibold">Download</a>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for file preview */}
      {modalFile && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-whitish rounded-2xl shadow-2xl max-w-2xl w-full p-6 relative border-2 border-purplish">
            <button onClick={closeModal} className="absolute top-3 right-4 text-purplish text-3xl font-bold">&times;</button>
            <div className="mb-4 font-semibold text-darkish text-lg">{modalFile.name}</div>
            <div>{modalContent}</div>
          </div>
        </div>
      )}
    </div>
  );
} 