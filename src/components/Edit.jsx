import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

function Edit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [roles, setRoles] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) {
      navigate('/login');
      return;
    }

    setToken(storedToken);

    try {
      const decoded = jwtDecode(storedToken);
      setUsername(decoded.sub);
      setRoles(decoded.roles);
    } catch (e) {
      navigate('/login');
    }

    loadBlog(storedToken);
  }, [navigate, id]);

  const loadBlog = async (token) => {
    try {
      const res = await fetch(`http://localhost:8080/api/blogs/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        setError('Failed to load blog');
        return;
      }

      const data = await res.json();
      setTitle(data.title);
      setContent(data.content);
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  const updateBlog = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`http://localhost:8080/api/blogs/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, title, content })
      });

      if (res.ok) {
        navigate(`/detail/${id}`);
      } else {
        const errData = await res.json();
        setError(errData.message || 'Failed to update blog');
      }
    } catch (err) {
      setError(err.message);
      console.error(err.message);
    }
  };

  return (
    <section>
      <div className='container p-5'>
        <h2>Edit blog</h2>

        <div className='card-blog p-5'>
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={updateBlog}>
            <div className="mb-3">
              <label htmlFor="title" className="form-label fw-bold">Blog Title</label>
              <input
                type="text"
                className="form-control"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder='Enter blog title...'
                required
              />
            </div>
            <div className="mb-3">
              <label htmlFor="content" className="form-label fw-bold">Blog Content</label>
              <textarea
                className="form-control"
                id="content"
                rows="5"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder='Write your blog content here...'
                required
              ></textarea>
            </div>
            <button type="submit" className="btn btn-primary">Save changes</button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Edit;
