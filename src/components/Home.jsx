import { format } from 'date-fns';
import { jwtDecode } from 'jwt-decode';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Home() {
    const [blogs, setBlogs] = useState([]);
    const [token, setToken] = useState('');
    const [username, setUsername] = useState('');
    const [roles, setRoles] = useState(null);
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

        loadBlogs('Bearer ' + storedToken);
    }, []);

    const loadBlogs = async (authorization) => {
        try {
            const res = await fetch('http://localhost:8080/api/blogs', {
                headers: {
                    'Authorization': authorization
                }
            });

            if (!res.ok) return;

            const data = await res.json();
            setBlogs(data);
        } catch (error) {
            console.error(error.message);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    return (
        <section>
            <div className='container p-5'>
                <h2 className="mb-4">All Blogs</h2>
                {blogs.length === 0 ? (
                    <p>No blogs found.</p>
                ) : (
                    <div className="row">
                        {blogs.map((blog) => (
                            <div className='card-blog mb-3 p-4' key={blog.id}>
                                <Link to={`/detail/${blog.id}`} className='text-decoration-none'>
                                    <h2 className='fw-bold'>{blog.title}</h2>
                                    <p className='mb-3'>{blog.content}</p>
                                    <div className='d-flex justify-content-between mb-1'>
                                        <p className='text-danger fw-bold m-0'>View More...</p>

                                        <p className='m-0'>Likes: <span className='fw-bold pr-5'>{blog.likes?.length || 0}</span></p>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default Home;
