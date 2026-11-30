import React from 'react'
import Navbar from '../Nav/Navbar'
import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const navigate =useNavigate();

  return (
    <div className=''>
      <Navbar/>
        <div>
            <h1>Trackly</h1>
            <h2>All your job applications in one place</h2>
            <p>Trackly helps yaou track your job application, track resume uploaded, get interview tips and  stay organised througout your job search</p>
            <p>Trackly gives job seekers  one smart workspace to manage applications , and track progess</p>
        </div>

        <button onClick={() => navigate("/login")}>
        Get Started
      </button>

    </div>  
  )
}
