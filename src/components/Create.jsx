import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

function Create() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [token, setToken] = useState('');
    const [username, setUsername] = useState('');
    const [roles, setRoles] = useState(null);
    const [error, setError] = useState('');
    const navigate = useNavigate();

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
    }, [navigate]);

    const create = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch('http://localhost:8080/api/blogs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ title, content })
            });

            if (res.ok) {
                const data = await res.json();
                navigate(`/detail/${data.id}`);
            } else {
                const err = await res.json();
                setError(err.message || 'Failed to create blog');
            }
        } catch (err) {
            setError(err.message);
            console.error(err.message);
        }
    };

    return (
        <section>
            <div className='container p-5'>
                <h2>Create a new blog</h2>
                <div className='card-blog p-5'>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <form onSubmit={create}>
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
                        <button type="submit" className="btn btn-primary">Add Blog</button>
                    </form>
                </div>
            </div>
        </section>
    )
}

export default Create;
