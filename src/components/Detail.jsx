import { format } from 'date-fns';
import { jwtDecode } from 'jwt-decode';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

function Detail() {
    const { id } = useParams();
    const [blog, setBlog] = useState(null);
    const [token, setToken] = useState('');
    const [username, setUsername] = useState('');
    const [roles, setRoles] = useState(null);
    const [newComment, setNewComment] = useState('');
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

        loadBlog('Bearer ' + storedToken);
    }, [id, navigate]);

    const loadBlog = async (authorization) => {
        try {
            const res = await fetch(`http://localhost:8080/api/blogs/${id}`, {
                headers: { 'Authorization': authorization }
            });

            if (!res.ok) {
                return;
            }

            const data = await res.json();
            setBlog(data);
        } catch (error) {
            console.error(error.message);
        }
    };

    const toggleLike = async () => {
        try {
            const res = await fetch(`http://localhost:8080/api/blogs/${id}/like`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                const updatedBlog = await res.json();
                setBlog(updatedBlog);
            }
        } catch (err) {
            console.error(err.message);
        }
    };

    const addComment = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch(`http://localhost:8080/api/comments/blog/${id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ content: newComment })
            });

            if (res.ok) {
                const updatedComment = await res.json();
                setBlog({
                    ...blog,
                    comments: [...blog.comments, updatedComment]
                });
                setNewComment('');
            }
        } catch (err) {
            console.error(err.message);
        }
    };

    const deleteBlog = async () => {
        if (!window.confirm('Are you sure you want to delete this blog?')) return;
        try {
            const res = await fetch(`http://localhost:8080/api/blogs/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                navigate('/');
            }
        } catch (err) {
            console.error(err.message);
        }
    };

    if (!blog) {
        return <div className="container mt-5">Loading...</div>;
    }

    const likedByUser = blog.likes?.some(user => user.username === username);
    const isAuthor = blog.author?.username === username;
    const isAdmin = roles?.includes('ROLE_ADMIN');

    return (
        <section>
            <div className='container p-5'>
                <div className='card-blog p-5'>
                    {blog && <>
                        <div>
                            <div className='d-flex justify-content-between align-items-start'>
                                <h2 className='fw-bold mb-3'>{blog.title}</h2>
                                {(isAuthor || isAdmin) && (
                                    <div className='d-flex flex-column gap-1'>
                                        <button className='btn btn-danger' onClick={deleteBlog}>Delete</button>
                                        <Link to={`/edit/${blog.id}`} className='btn btn-primary text-decoration-none'>Edit</Link>
                                    </div>
                                )}
                            </div>
                            <p className='fst-italic fs-4'>{blog.content}</p>

                            <div className='d-flex justify-content-between align-items-start'>
                                <div>
                                    <p>Likes: <span className='fw-bold'>{blog.likes?.length || 0}</span></p>
                                    <button
                                        className={`btn ${likedByUser ? 'btn-primary' : 'btn-outline-primary'} me-2`}
                                        onClick={toggleLike}
                                    >
                                        {likedByUser ? 'Unlike' : 'Like'}
                                    </button>
                                </div>

                                <div>
                                    <p className='text-end fs-4'>By: <span className='fw-bold'>{blog.author?.name}</span></p>
                                    <p className='text-end'>Created at: <span className='fw-bold'>{format(new Date(blog.createdAt), 'dd MMM yyyy')}</span></p>
                                </div>
                            </div>
                        </div>


                        {blog.comments?.length > 0 && <p>Comments:</p>}
                        {blog.comments?.length > 0 && blog.comments.map((comment) => (
                            <div key={comment.id} className='comment p-3'>
                                <div className='d-flex justify-content-between align-items-start'>
                                    <p className='author m-0 fw-bold'>{comment.user.name}</p>
                                </div>
                                <p className='m-0'>{comment.content}</p>
                            </div>
                        ))}

                        <form className='mt-4' onSubmit={addComment}>
                            <div className='mb-3' >
                                <label htmlFor='comment' className='form-label'>Write a comment</label>
                                <textarea
                                    className='form-control'
                                    id='comment'
                                    rows='4'
                                    placeholder='Enter your comment here...'
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    required>
                                </textarea>
                            </div>
                            <button type='submit' className='btn btn-primary'>Submit</button>
                        </form>

                    </>
                    }
                </div>
            </div>
        </section>
    );
}

export default Detail;
