import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  const [selectedMember, setSelectedMember] = useState(null);

  const teamMembers = [
    {
      id: 'osama',
      name: 'Osama Ghafoor',
      role: 'Front End Developer',
      idNumber: '02-135242-040',
      image: '/images/osama.jpg',
      color: 'border-blue-500/50',
      titleColor: 'text-blue-400',
      subtitleColor: 'text-purple-400',
      summary:
        'As the front-end architect, Osama brings interfaces to life with polished React, Tailwind, and accessible design. He crafts high-performance responsive layouts, implements smooth animations, and ensures every interaction feels intuitive and modern.',
      details:
        'He is responsible for creating the visual layer of the app, building reusable components, and optimizing the user experience for both desktop and mobile users.',
    },
    {
      id: 'hasnain',
      name: 'Hasnain Akram',
      role: 'UI/UX Designer',
      idNumber: '02-135242-044',
      image: '/images/hasnain.jpg',
      color: 'border-purple-500/50',
      titleColor: 'text-blue-400',
      subtitleColor: 'text-purple-400',
      summary:
        'Hasnain is the creative lead shaping the app’s user experience through clean wireframes, thoughtful journeys, and branding cohesion. He blends visual hierarchy, color theory, and usability research to make collaboration effortless and inspiring.',
      details:
        'He defines user flows, designs interfaces that reduce friction, and ensures every screen communicates clarity and purpose.',
    },
    {
      id: 'shariq',
      name: 'Shariq Shabbir',
      role: 'Backend Developer',
      idNumber: '02-135242-043',
      image: '/images/shariq.jpg',
      color: 'border-pink-500/50',
      titleColor: 'text-blue-400',
      subtitleColor: 'text-purple-400',
      summary:
        'Shariq powers the application with scalable backend logic, database modeling, and API design. He builds secure authentication, real-time project flows, and robust data services that keep teams synced and productive.',
      details:
        'He is in charge of server-side engineering, data integrity, and performance optimization so the collaboration platform works reliably under load.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-purple-900 to-black overflow-hidden">
        {/* Animated Background Particles */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          {/* Logo */}
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg">
              <i className="bi bi-lightning-charge-fill text-2xl text-white"></i>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent animate-fade-in">
            Collaborate. Create. Succeed.
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto animate-fade-in delay-200">
            A smart platform for student project collaboration
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in delay-400">
            <Link
              to="/register"
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 bg-white/10 backdrop-blur-lg border border-white/20 hover:bg-white/20 text-white font-semibold rounded-xl transition-all duration-300"
            >
              Login
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-4 bg-gray-800">
        <div className="max-w-6xl mx-auto text-center">
          <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto mb-8"></div>
          
          {/* Video */}
          <div className="mb-8 w-full rounded-3xl overflow-hidden shadow-xl mx-auto">
            <video
              controls
              className="w-full h-auto"
            >
              <source src="/videos/InShot_20260411_010540326.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          
          <p className="text-lg md:text-xl text-gray-300 leading-relaxed">
            This platform helps students manage projects, collaborate with team members, and track tasks efficiently in one place.
          </p>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-4 bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Meet the Creators
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => setSelectedMember(member)}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 group text-left"
              >
                <div className="text-center">
                  <img
                    src={member.image}
                    alt={member.name}
                    className={`w-28 h-28 rounded-full mx-auto mb-4 border-4 ${member.color}`}
                  />
                  <h3 className="text-xl font-semibold mb-1">{member.name}</h3>
                  <p className="text-blue-400 text-sm mb-2">{member.idNumber}</p>
                  <p className="text-purple-400 font-medium mb-3">{member.role}</p>
                  <p className="text-gray-300 text-sm mb-4">{member.summary}</p>
                  <div className="flex justify-center space-x-4">
                    <span className="text-gray-400 transition-colors">
                      <i className="bi bi-github text-xl"></i>
                    </span>
                    <span className="text-gray-400 transition-colors">
                      <i className="bi bi-linkedin text-xl"></i>
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-5xl rounded-3xl bg-slate-950/95 border border-white/10 shadow-2xl overflow-hidden max-h-[calc(100vh-3rem)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 gap-0 md:grid-cols-[260px_minmax(0,1fr)]">
              <div className="bg-slate-900 p-6 flex items-center justify-center">
                <img
                  src={selectedMember.image}
                  alt={selectedMember.name}
                  className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-8 border-violet-500/40 shadow-2xl object-cover"
                />
              </div>
              <div className="p-6 text-left overflow-y-auto max-h-[calc(100vh-3rem)]">
                <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
                  <div>
                    <p className="text-sm uppercase text-blue-400 tracking-[0.3em] mb-2">Team Spotlight</p>
                    <h3 className="text-3xl sm:text-4xl font-bold mb-2">{selectedMember.name}</h3>
                    <p className="text-base text-white/80 mb-2">{selectedMember.role}</p>
                    <p className="text-sm text-gray-400">{selectedMember.idNumber}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMember(null)}
                    className="rounded-full border border-white/15 bg-white/5 px-4 py-3 text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <i className="bi bi-x-lg text-2xl"></i>
                  </button>
                </div>
                <p className="text-gray-300 leading-relaxed mb-5">{selectedMember.summary}</p>
                <p className="text-gray-300 leading-relaxed mb-6">{selectedMember.details}</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white/5 p-5 border border-white/10">
                    <p className="text-sm text-gray-400 uppercase mb-2">Core Strength</p>
                    <p className="text-white">Responsive layouts, user flows, and polished UI components.</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-5 border border-white/10">
                    <p className="text-sm text-gray-400 uppercase mb-2">Focus Area</p>
                    <p className="text-white">Creating engaging team experiences that feel fast, clear, and modern.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Features Section */}
      <section className="py-20 px-4 bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                <i className="bi bi-folder-fill text-blue-400 text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Project Management</h3>
              <p className="text-gray-300">Organize and manage your projects with ease, track progress and deadlines.</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                <i className="bi bi-people-fill text-purple-400 text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Team Collaboration</h3>
              <p className="text-gray-300">Work together seamlessly with your team members in real-time.</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center mb-4">
                <i className="bi bi-check2-square text-pink-400 text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Task Tracking</h3>
              <p className="text-gray-300">Monitor tasks, assign responsibilities, and stay on top of your goals.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-black border-t border-gray-800">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-400 mb-4">© 2026 Student Project Collaboration</p>
          <div className="flex justify-center space-x-6">
            <Link to="/login" className="text-gray-400 hover:text-white transition-colors">
              Login
            </Link>
            <Link to="/register" className="text-gray-400 hover:text-white transition-colors">
              Signup
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;