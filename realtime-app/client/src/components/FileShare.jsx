import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function FileShare({ roomCode }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const loadFiles = async () => {
    const res = await api.get(`/api/files/room/${roomCode}`);
    setFiles(res.data);
  };

  useEffect(() => {
    loadFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('roomCode', roomCode);

    setUploading(true);
    try {
      await api.post('/api/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await loadFiles();
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDownload = async (id, name) => {
    const res = await api.get(`/api/files/download/${id}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <input type="file" onChange={handleUpload} disabled={uploading} />
      {uploading && <p>Uploading...</p>}
      <ul>
        {files.map((f) => (
          <li key={f._id}>
            {f.originalName} ({Math.round(f.size / 1024)} KB){' '}
            <button onClick={() => handleDownload(f._id, f.originalName)}>Download</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
