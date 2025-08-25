import { useState } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './components/Home'
import Create from './components/Create'
import Detail from './components/Detail';
import Edit from './components/Edit';
import Login from './components/Login';
import Register from './components/Register';

function App() {
  const [count, setCount] = useState(0)

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />}/>
        <Route path="/register" element={<Register />}/>
        <Route path="/login" element={<Login />}/>
        <Route path="/create" element={<Create />}/>
        <Route path="/detail/:id" element={<Detail />}/>
        <Route path="/edit/:id" element={<Edit />}/>
      </Routes>
    </Router>
  )
}

export default App
