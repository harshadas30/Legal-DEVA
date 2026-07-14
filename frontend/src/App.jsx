import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import CitizenServices from './components/CitizenServices';
import Dignitaries from './components/Dignitaries';
import ThreeColumns from './components/ThreeColumns';
import Footer from './components/Footer';
import NariNyayaSeva from './components/NariNyayaSeva';
import TrackCase from './components/TrackCase';
import MitraChat from './components/MitraChat';
import GovOperation from './components/GovOperation';
import KisanSeva from './components/KisanSeva';
import InformalWorkers from './components/InformalWorkers';
import ConsumerRights from './components/ConsumerRights';
import AboutUs from './components/AboutUs';
import Library from './components/Library';
import LegalResearch from './components/LegalResearch';
import Documents from './components/Documents';
import { MessageSquareText } from 'lucide-react';
import './App.css';

function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <CitizenServices />
        <Dignitaries />
        <ThreeColumns />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const [globalChatOpen, setGlobalChatOpen] = useState(false);

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/nari-nyaya" element={<NariNyayaSeva />} />
          <Route path="/track-case" element={<TrackCase />} />
          <Route path="/gov-operation" element={<GovOperation />} />
          <Route path="/kisan-seva" element={<KisanSeva />} />
          <Route path="/informal-workers" element={<InformalWorkers />} />
          <Route path="/consumer-rights" element={<ConsumerRights />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/library" element={<Library />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/legal-research" element={<LegalResearch />} />
        </Routes>

        {/* Global Floating Chatbot Button */}
        <button
          className="global-chat-fab"
          onClick={() => setGlobalChatOpen(true)}
          title="Ask Mitra - AI Legal Assistant"
        >
          <MessageSquareText size={20} />
          <span className="fab-circle-text">Ask Mitra</span>
        </button>

        {/* Global Chat Modal */}
        {globalChatOpen && <MitraChat onClose={() => setGlobalChatOpen(false)} />}
      </div>
    </Router>
  );
}
