import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [username, setUsername] = useState('');
  const [files, setFiles] = useState([]);

  const handleUpload = async () => {
    if (!file || !username) return alert('Add username & file');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('username', username);
    await axios.post('http://localhost:5000/upload', formData);
    fetchFiles();
  };

  const fetchFiles = async () => {
    const res = await axios.get('http://localhost:5000/files');
    setFiles(res.data);
  };

  useEffect(() => { fetchFiles(); }, []);

  return (
    <div className="container">
      <div className="header">
        <h1 className="glitch" data-text="Victonnel-Tech-254">
          Victonnel-Tech-254
        </h1>
        <p>Upload and download your VPN files securely</p>
      </div>

      <div style={{ marginTop: '30px' }}>
        <input
          type="text"
          placeholder="Your username"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        <input type="file" onChange={e => setFile(e.target.files[0])} />
        <button onClick={handleUpload}>Upload VPN File</button>
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2>VPN Feed</h2>
        {files.map(f => (
          <div key={f._id} style={{ marginBottom: '10px', background: '#0f4dc0', padding: '10px', borderRadius: '5px' }}>
            <p><strong>{f.uploadedBy}</strong> uploaded:</p>
            <a href={`http://localhost:5000/uploads/${f.filename}`} download>{f.originalname}</a>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
