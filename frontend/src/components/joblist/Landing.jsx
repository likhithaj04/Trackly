
import React from 'react'
import Navbar from '../Nav/Navbar'
import { useNavigate } from 'react-router-dom'
import landing from '../../assets/landing.png'

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-100 via-purple-100 to-gray-800 text-slate-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-8 py-24 flex gap-16 items-center min-h-[85vh]">

        {/* Left side */}
        <div className="flex-1">
          <h1 className="text-7xl font-extrabold text-black mb-5">
            Trackly
          </h1>

          <h2 className="text-4xl font-semibold mb-6 leading-tight">
            All your job applications in one place
          </h2>

          <p className="text-slate-700 text-lg mb-5 leading-relaxed font-bold">
            Trackly helps you track your job applications, keep track of the
            resumes you uploaded, get interview tips and stay organised
            throughout your job search.
          </p>

          <p className="text-slate-700 mb-8 leading-relaxed italic">
            "Trackly gives job seekers one smart workspace to manage
            applications and track progress"
          </p>

          <button
            onClick={() => navigate('/login')}
            className="bg-fuchsia-900 hover:bg-blue-700 text-white font-semibold px-9 py-3.5 rounded-lg transition shadow-lg"
          >
            Get Started
          </button>
        </div>

        {/* Right side - Dashboard preview */}
        <div className="flex-[1.4]">
          <div className="bg-white border border-white/60 rounded-2xl shadow-2xl
                          w-full h-130 flex items-center justify-center
                          overflow-hidden">

            {/* Replace with your dashboard screenshot */}
            <img
              src={landing}
              alt="Trackly dashboard preview"
              className="w-full h-full object-cover"
            />

          </div>
        </div>

      </div>
    </div>
  )
}
