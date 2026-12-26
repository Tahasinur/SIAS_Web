import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import About from './pages/About';
import Admin from './pages/Admin';
import Alumni from './pages/Alumni';
import AlumniProfile from './pages/AlumniProfile';
import Contact from './pages/Contact';
import Events from './pages/Events';
import Home from './pages/Home';
import Join from './pages/Join';
import News from './pages/News';
import NotFound from './pages/NotFound';
import Privacy from './pages/Privacy';
import Resources from './pages/Resources';
import Scholarships from './pages/Scholarships';
import Search from './pages/Search';
import Sessions from './pages/Sessions';
import SignIn from './pages/SignIn';

function App() {
  return (
    <div>
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/alumni" element={<Alumni />} />
        <Route path="/alumni/:id" element={<AlumniProfile />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/events" element={<Events />} />
        <Route path="/join" element={<Join />} />
        <Route path="/news" element={<News />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/scholarships" element={<Scholarships />} />
        <Route path="/search" element={<Search />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
