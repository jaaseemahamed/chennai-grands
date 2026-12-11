import React, { useState, useEffect } from "react";
import { MapPin, Phone, Star, Mountain, Building2, ArrowRight, Menu, X } from "lucide-react";
import ChatBot from "./ChatBot";

export default function LandingPage({ onSelectResort, user, onLogout, onLogin }) {
  const [hovered, setHovered] = useState(null);
  const [visible, setVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
  }, []);

  return (
    <div className="landing-root">
      {/* Background */}
      <div className="landing-bg">
        <div className="landing-bg-gradient" />
        <div className="landing-particles">
          {[...Array(20)].map((_, i) => (
            <div key={i} className={`particle particle-${i % 5}`} />
          ))}
        </div>
      </div>

      {/* Header */}
      <header
        className={`landing-header ${visible ? "visible" : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape") setMenuOpen(false);
        }}
      >
        <div className="landing-logo">
          <div className="landing-logo-icon">CGR</div>
          <div className="landing-logo-text">
            <span className="landing-brand">CHENNAI GRAND</span>
            <span className="landing-brand-sub">RESIDENCY GROUP</span>
          </div>
        </div>
        <div className="landing-header-actions">
          {user && (
            <div className="landing-user-bar">
              <span className="landing-user-greet">👋 Welcome, <strong>{user.displayName || user.name || user.email}</strong></span>
              <button className="landing-logout-btn" onClick={onLogout}>Sign Out</button>
            </div>
          )}
          <div className="landing-nav">
            <button
              className="landing-menu-toggle"
              type="button"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="landing-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
            </button>
            {menuOpen && (
              <nav className="landing-navigation" id="landing-navigation" aria-label="Main navigation">
                <a href="#landing-home" onClick={() => setMenuOpen(false)}>Home</a>
                <a href="#landing-resorts" onClick={() => setMenuOpen(false)}>Resorts</a>
                <a href="#landing-contact" onClick={() => setMenuOpen(false)}>Contact</a>
              </nav>
            )}
          </div>
        </div>
      </header>

      {/* Hero Text */}
      <div className={`landing-hero ${visible ? "visible" : ""}`}>
        <div className="landing-tagline">✦ TWO ICONIC DESTINATIONS ✦</div>
        <h1 className="landing-title">
          Choose Your<br />
          <span className="landing-title-gold">Perfect Escape</span>
        </h1>
        <p className="landing-subtitle">
          Discover two extraordinary retreats, each offering a unique slice of luxury
        </p>
      </div>

      <section id="landing-home" className="landing-about" aria-labelledby="landing-about-title">
        <div className="landing-about-copy">
          <p className="landing-section-eyebrow">ABOUT OUR STAYS</p>
          <h2 id="landing-about-title">Two Kodaikanal stays, thoughtful care throughout.</h2>
          <p>
            For 2.5 years, Chennai Grand Residency Group has welcomed guests to two
            distinct Kodaikanal stays: a peaceful mountain-view retreat and a city-view
            residence.
          </p>
          <p>
            We help guests choose the stay that suits them and provide attentive support
            with questions and booking requests throughout their visit.
          </p>
        </div>
        <div className="landing-about-highlight">
          <strong>2.5</strong>
          <span>years in hospitality</span>
          <span className="landing-about-support">Guest support throughout your stay</span>
        </div>
      </section>

      {/* Resort Cards */}
      <div id="landing-resorts" className={`landing-cards ${visible ? "visible" : ""}`}>

        {/* Card 1: Hill & Mountain View – Kodaikanal */}
        <div
          className={`resort-card hill-card ${hovered === "hill" ? "card-hovered" : ""}`}
          onMouseEnter={() => setHovered("hill")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => onSelectResort("hill")}
        >
          <div className="card-bg-image hill-bg" />
          <div className="card-overlay" />
          <div className="card-content">
            <div className="card-icon-row">
              <div className="card-icon"><Mountain size={28} /></div>
              <div className="card-rating"><Star size={14} fill="currentColor" /> 5.0</div>
            </div>
            <div className="card-location">
              <MapPin size={16} />
              <span>Kodaikanal, Tamil Nadu</span>
            </div>
            <h2 className="card-title">Chennai Grand<br />Residency</h2>
            <p className="card-view-type hill-view">🏔️ Hill &amp; Mountain View</p>
            <p className="card-desc">
              Nestled in the misty hills of Kodaikanal, this serene retreat offers
              panoramic mountain vistas and a cool alpine escape from the city.
            </p>
            <div className="card-features">
              <span className="card-feat">10 Premium Rooms</span>
              <span className="card-feat">Mountain Views</span>
              <span className="card-feat">Peaceful Retreat</span>
            </div>
            <button className="card-btn hill-btn">
              <span>Explore &amp; Book</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="cards-divider">
          <div className="divider-line" />
          <div className="divider-or">OR</div>
          <div className="divider-line" />
        </div>

        {/* Card 2: City View – Kodaikanal */}
        <div
          className={`resort-card city-card ${hovered === "city" ? "card-hovered" : ""}`}
          onMouseEnter={() => setHovered("city")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => onSelectResort("city")}
        >
          <div className="card-bg-image city-bg" />
          <div className="card-overlay" />
          <div className="card-content">
            <div className="card-icon-row">
              <div className="card-icon city-icon"><Building2 size={28} /></div>
              <div className="card-rating"><Star size={14} fill="currentColor" /> 5.0</div>
            </div>
            <div className="card-location">
              <MapPin size={16} />
              <span>No 02, Vilpatti Road, Naidupuram, Kodaikanal</span>
            </div>
            <h2 className="card-title">Roshan's Chennai<br />Grand Residency</h2>
            <p className="card-view-type city-view">🌆 City View</p>
            <p className="card-desc">
              Experience luxury at its finest in the heart of Kodaikanal, with
              stunning city views and world-class contemporary amenities.
            </p>
            <div className="card-features">
              <span className="card-feat">City View</span>
              <span className="card-feat">15 Premium Rooms</span>
              <span className="card-feat">Prime Location</span>
            </div>
            <button className="card-btn city-btn">
              <span>Explore &amp; Book</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <section id="landing-contact" className="landing-contact" aria-labelledby="landing-contact-title">
        <div className="landing-contact-heading">
          <p className="landing-section-eyebrow">WE'RE HERE TO HELP</p>
          <h2 id="landing-contact-title">Contact &amp; Locations</h2>
          <p>Call us or get directions to either Chennai Grand Residency stay.</p>
        </div>
        <div className="landing-contact-grid">
          <article className="landing-contact-card">
            <h3>Chennai Grand Residency</h3>
            <p className="landing-contact-type">Hill &amp; Mountain View</p>
            <address>
              Near Manorama Building, Pachamarathu Odai, Naidupuram, Kodaikanal
            </address>
            <a href="tel:+919342106671"><Phone size={17} /> +91 93421 06671</a>
            <a href="tel:+919789058023"><Phone size={17} /> +91 97890 58023</a>
            <a href="https://maps.app.goo.gl/y2HpCeBNegftkiMfA" target="_blank" rel="noreferrer">
              <MapPin size={17} /> Get directions
            </a>
          </article>
          <article className="landing-contact-card city-contact-card">
            <h3>Roshan's Chennai Grand Residency</h3>
            <p className="landing-contact-type">City View</p>
            <address>No 02, Vilpatti Road, Naidupuram, Kodaikanal</address>
            <a href="tel:+919342106671"><Phone size={17} /> +91 93421 06671</a>
            <a href="tel:+919789058023"><Phone size={17} /> +91 97890 58023</a>
            <a href="https://www.google.com/maps/search/No+02,+Vilpatti+Road,+Naidupuram,+Kodaikanal" target="_blank" rel="noreferrer">
              <MapPin size={17} /> Get directions
            </a>
          </article>
        </div>
      </section>

      <ChatBot mode="landing" onSelectProperty={onSelectResort} />
 
      {/* Footer */}
      <div className="landing-footer">
        <p>© 2025 Chennai Grand Residency Group · All Rights Reserved</p>
        <button className="landing-admin-link" onClick={() => onSelectResort("admin")}>
          🔑 Admin Dashboard
        </button>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        .landing-root {
          min-height: 100vh;
          background: #08090a;
          font-family: 'Inter', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          overflow: hidden;
          position: relative;
        }

        /* Background */
        .landing-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
        }

        .landing-bg-gradient {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 20% 20%, rgba(92, 61, 0, 0.35) 0%, transparent 60%),
            radial-gradient(ellipse 80% 60% at 80% 80%, rgba(0, 40, 80, 0.35) 0%, transparent 60%),
            linear-gradient(180deg, #08090a 0%, #0e1117 100%);
        }

        .landing-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }

        .particle {
          position: absolute;
          border-radius: 50%;
          animation: float linear infinite;
          opacity: 0.15;
        }

        ${[...Array(20)].map((_, i) => `
          .particle:nth-child(${i + 1}) {
            width: ${6 + (i % 4) * 4}px;
            height: ${6 + (i % 4) * 4}px;
            left: ${(i * 17 + 5) % 100}%;
            top: ${(i * 23 + 10) % 100}%;
            background: ${i < 10 ? '#d4af37' : '#4a90d9'};
            animation-duration: ${15 + (i % 5) * 4}s;
            animation-delay: ${i * -2}s;
          }
        `).join('')}

        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); opacity: 0.1; }
          50% { opacity: 0.25; }
          100% { transform: translateY(-120px) rotate(360deg); opacity: 0; }
        }

        /* Header */
        .landing-header {
          position: relative;
          z-index: 10;
          width: 100%;
          padding: 32px 60px;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          opacity: 0;
          transform: translateY(-20px);
          transition: all 0.8s ease;
        }

        .landing-header.visible { opacity: 1; transform: translateY(0); }

        .landing-header-actions {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-left: auto;
        }

        .landing-nav { position: relative; }

        .landing-menu-toggle {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(212, 175, 55, 0.45);
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.06);
          color: #f4d03f;
          cursor: pointer;
          transition: background 0.25s, border-color 0.25s, transform 0.25s;
        }

        .landing-menu-toggle:hover {
          background: rgba(212, 175, 55, 0.14);
          border-color: rgba(212, 175, 55, 0.75);
          transform: translateY(-1px);
        }

        .landing-menu-toggle:focus-visible,
        .landing-navigation a:focus-visible {
          outline: 2px solid #f4d03f;
          outline-offset: 3px;
        }

        .landing-navigation {
          position: absolute;
          top: calc(100% + 12px);
          right: 0;
          z-index: 20;
          min-width: 180px;
          display: flex;
          flex-direction: column;
          padding: 8px;
          border: 1px solid rgba(212, 175, 55, 0.3);
          border-radius: 14px;
          background: rgba(14, 17, 23, 0.97);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
        }

        .landing-navigation a {
          padding: 12px 14px;
          border-radius: 8px;
          color: rgba(255, 255, 255, 0.82);
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          transition: background 0.2s, color 0.2s;
        }

        .landing-navigation a:hover {
          background: rgba(212, 175, 55, 0.12);
          color: #f4d03f;
        }

        .landing-user-bar {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .landing-user-greet {
          color: rgba(255,255,255,0.75);
          font-size: 14px;
        }

        .landing-user-greet strong {
          color: #f4d03f;
          font-weight: 600;
        }

        .landing-logout-btn {
          padding: 8px 18px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 20px;
          color: rgba(255,255,255,0.7);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.25s;
          font-family: inherit;
        }

        .landing-logout-btn:hover {
          background: rgba(255,255,255,0.12);
          color: #fff;
        }

        .landing-logo {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .landing-logo-icon {
          width: 52px;
          height: 52px;
          background: linear-gradient(135deg, #d4af37, #f4d03f);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          color: #1a1a1a;
          font-size: 18px;
          letter-spacing: 1px;
          box-shadow: 0 8px 32px rgba(212, 175, 55, 0.3);
        }

        .landing-logo-text {
          display: flex;
          flex-direction: column;
        }

        .landing-brand {
          font-size: 20px;
          font-weight: 700;
          letter-spacing: 2px;
          color: #fff;
        }

        .landing-brand-sub {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 3px;
          color: rgba(212, 175, 55, 0.8);
        }

        /* Hero Text */
        .landing-hero {
          position: relative;
          z-index: 10;
          text-align: center;
          padding: 20px 40px 50px;
          opacity: 0;
          transform: translateY(20px);
          transition: all 0.8s ease 0.2s;
        }

        .landing-hero.visible { opacity: 1; transform: translateY(0); }

        .landing-tagline {
          color: rgba(212, 175, 55, 0.9);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 4px;
          margin-bottom: 20px;
        }

        .landing-title {
          font-family: 'Playfair Display', serif;
          font-size: 62px;
          font-weight: 700;
          color: white;
          line-height: 1.15;
          margin-bottom: 20px;
        }

        .landing-title-gold {
          background: linear-gradient(135deg, #d4af37, #f4d03f, #d4af37);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .landing-subtitle {
          font-size: 17px;
          color: rgba(255, 255, 255, 0.55);
          font-weight: 400;
          max-width: 500px;
          margin: 0 auto;
          line-height: 1.6;
        }

        .landing-about,
        .landing-contact {
          position: relative;
          z-index: 10;
          width: min(1100px, calc(100% - 48px));
          margin: 0 auto 64px;
          scroll-margin-top: 24px;
        }

        .landing-about {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 260px;
          align-items: center;
          gap: 48px;
          padding: 44px;
          border: 1px solid rgba(212, 175, 55, 0.18);
          border-radius: 24px;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.015));
        }

        .landing-section-eyebrow {
          margin-bottom: 12px;
          color: #d4af37;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .landing-about h2,
        .landing-contact-heading h2 {
          margin-bottom: 16px;
          color: #fff;
          font-family: 'Playfair Display', serif;
          font-size: 32px;
          line-height: 1.25;
        }

        .landing-about-copy > p:not(.landing-section-eyebrow),
        .landing-contact-heading > p:not(.landing-section-eyebrow) {
          color: rgba(255, 255, 255, 0.65);
          font-size: 15px;
          line-height: 1.8;
        }

        .landing-about-copy > p + p { margin-top: 12px; }

        .landing-about-highlight {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 28px 20px;
          border: 1px solid rgba(212, 175, 55, 0.24);
          border-radius: 20px;
          background: rgba(212, 175, 55, 0.07);
          text-align: center;
        }

        .landing-about-highlight strong {
          color: #f4d03f;
          font-family: 'Playfair Display', serif;
          font-size: 54px;
          line-height: 1;
        }

        .landing-about-highlight > span:nth-child(2) {
          margin-top: 8px;
          color: rgba(255, 255, 255, 0.7);
          font-size: 13px;
        }

        .landing-about-support {
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid rgba(212, 175, 55, 0.2);
          color: #fff;
          font-size: 13px;
          line-height: 1.5;
        }

        /* Cards Section */
        .landing-cards {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: stretch;
          gap: 0;
          padding: 0 40px 60px;
          max-width: 1200px;
          width: 100%;
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.8s ease 0.4s;
        }

        .landing-cards.visible { opacity: 1; transform: translateY(0); }

        /* Resort Card */
        .resort-card {
          flex: 1;
          position: relative;
          border-radius: 28px;
          overflow: hidden;
          cursor: pointer;
          min-height: 560px;
          transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid rgba(255, 255, 255, 0.06);
        }

        .resort-card.card-hovered {
          transform: translateY(-10px) scale(1.01);
          border-color: rgba(212, 175, 55, 0.3);
          box-shadow: 0 40px 80px rgba(0, 0, 0, 0.5);
        }

        .city-card.card-hovered {
          border-color: rgba(74, 144, 217, 0.3);
        }

        .landing-contact-heading {
          margin-bottom: 28px;
          text-align: center;
        }

        .landing-contact-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .landing-contact-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          padding: 28px;
          border: 1px solid rgba(212, 175, 55, 0.2);
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.035);
        }

        .landing-contact-card h3 {
          color: #fff;
          font-family: 'Playfair Display', serif;
          font-size: 21px;
        }

        .landing-contact-type {
          color: #d4af37;
          font-size: 13px;
          font-weight: 600;
        }

        .landing-contact-card address {
          min-height: 48px;
          color: rgba(255, 255, 255, 0.66);
          font-size: 14px;
          font-style: normal;
          line-height: 1.7;
        }

        .landing-contact-card a {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: rgba(255, 255, 255, 0.8);
          font-size: 14px;
          text-decoration: none;
        }

        .landing-contact-card a svg { color: #d4af37; }
        .landing-contact-card a:hover { color: #f4d03f; }
        .city-contact-card .landing-contact-type { color: #64b5f6; }
        .city-contact-card a svg { color: #64b5f6; }

        /* Background images */
        .card-bg-image {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
          transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
          filter: brightness(0.45) saturate(0.9);
        }

        .hill-bg {
          background-image: url('/city-background.png');
        }

        .city-bg {
          background-image: url('/naidupuram-view.png');
        }

        .resort-card.card-hovered .card-bg-image {
          transform: scale(1.08);
          filter: brightness(0.55) saturate(1.1);
        }

        .card-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            160deg,
            rgba(0,0,0,0.2) 0%,
            rgba(0,0,0,0.1) 40%,
            rgba(0,0,0,0.6) 100%
          );
          transition: all 0.5s ease;
        }

        .hill-card .card-overlay {
          background: linear-gradient(
            160deg,
            rgba(30, 15, 0, 0.3) 0%,
            rgba(0,0,0,0.15) 40%,
            rgba(15, 8, 0, 0.75) 100%
          );
        }

        .city-card .card-overlay {
          background: linear-gradient(
            160deg,
            rgba(0, 20, 40, 0.3) 0%,
            rgba(0,0,0,0.15) 40%,
            rgba(0, 10, 25, 0.75) 100%
          );
        }

        /* Card Content */
        .card-content {
          position: relative;
          z-index: 2;
          padding: 40px;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
        }

        .card-icon-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .card-icon {
          width: 56px;
          height: 56px;
          background: rgba(212, 175, 55, 0.15);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(212, 175, 55, 0.3);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #f4d03f;
          transition: all 0.3s;
        }

        .city-icon {
          background: rgba(74, 144, 217, 0.15);
          border-color: rgba(74, 144, 217, 0.3);
          color: #64b5f6;
        }

        .card-rating {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.15);
          padding: 8px 14px;
          border-radius: 20px;
          color: #f4d03f;
          font-weight: 700;
          font-size: 14px;
        }

        .card-location {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.65);
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 12px;
          letter-spacing: 0.5px;
        }

        .card-location svg { color: rgba(212, 175, 55, 0.8); }
        .city-card .card-location svg { color: rgba(100, 181, 246, 0.8); }

        .card-title {
          font-family: 'Playfair Display', serif;
          font-size: 30px;
          font-weight: 700;
          color: white;
          line-height: 1.3;
          margin-bottom: 10px;
        }

        .card-view-type {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 14px;
          letter-spacing: 0.5px;
        }

        .hill-view { color: #f4d03f; }
        .city-view { color: #64b5f6; }

        .card-desc {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.65);
          line-height: 1.7;
          margin-bottom: 22px;
        }

        .card-features {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 28px;
        }

        .card-feat {
          padding: 5px 14px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 20px;
          color: rgba(255, 255, 255, 0.75);
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.5px;
          backdrop-filter: blur(8px);
        }

        .card-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 16px 24px;
          border: none;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Inter', sans-serif;
          letter-spacing: 0.5px;
        }

        .hill-btn {
          background: linear-gradient(135deg, #d4af37, #f4d03f);
          color: #1a1a1a;
          box-shadow: 0 8px 30px rgba(212, 175, 55, 0.3);
        }

        .hill-btn:hover {
          box-shadow: 0 12px 40px rgba(212, 175, 55, 0.5);
          transform: translateY(-2px);
        }

        .city-btn {
          background: linear-gradient(135deg, #1565c0, #42a5f5);
          color: white;
          box-shadow: 0 8px 30px rgba(66, 165, 245, 0.3);
        }

        .city-btn:hover {
          box-shadow: 0 12px 40px rgba(66, 165, 245, 0.5);
          transform: translateY(-2px);
        }

        /* Divider */
        .cards-divider {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 0 24px;
          flex-shrink: 0;
        }

        .divider-line {
          width: 1px;
          flex: 1;
          background: linear-gradient(180deg, transparent, rgba(255,255,255,0.1), transparent);
        }

        .divider-or {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.04);
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.4);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1px;
          backdrop-filter: blur(8px);
          flex-shrink: 0;
        }

        /* Footer */
        .landing-footer {
          position: relative;
          z-index: 10;
          padding: 0 40px 32px;
          scroll-margin-top: 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }

        .landing-footer p {
          color: rgba(255, 255, 255, 0.2);
          font-size: 13px;
        }

        .landing-admin-link {
          background: none;
          border: none;
          color: rgba(212, 175, 55, 0.45);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s;
          font-family: inherit;
        }

        .landing-admin-link:hover {
          color: #f4d03f;
          text-shadow: 0 0 10px rgba(212, 175, 55, 0.3);
        }

        /* Responsive */
        @media (max-width: 900px) {
          .landing-title { font-size: 44px; }
          .landing-header { padding: 24px; }
          .landing-about { grid-template-columns: minmax(0, 1fr) 210px; gap: 28px; padding: 32px; }

          .landing-cards {
            flex-direction: column;
            padding: 0 20px 40px;
          }

          .cards-divider {
            flex-direction: row;
            padding: 16px 0;
          }

          .divider-line {
            width: auto;
            height: 1px;
            flex: 1;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
          }

          .resort-card { min-height: 480px; }
        }

        @media (max-width: 600px) {
          .landing-header { padding: 20px 16px; }
          .landing-logo { gap: 10px; }
          .landing-logo-icon { width: 44px; height: 44px; font-size: 16px; }
          .landing-brand { font-size: 14px; letter-spacing: 1.5px; }
          .landing-brand-sub { font-size: 9px; letter-spacing: 2px; }
          .landing-header-actions { gap: 10px; }
          .landing-user-bar { gap: 8px; }
          .landing-user-greet { max-width: 120px; font-size: 11px; }
          .landing-logout-btn { padding: 7px 10px; font-size: 11px; }
          .landing-menu-toggle { width: 42px; height: 42px; }
          .landing-about,
          .landing-contact { width: calc(100% - 32px); margin-bottom: 44px; }
          .landing-about { grid-template-columns: 1fr; gap: 22px; padding: 26px 22px; }
          .landing-about h2,
          .landing-contact-heading h2 { font-size: 27px; }
          .landing-about-highlight { padding: 22px; }
          .landing-contact-grid { grid-template-columns: 1fr; }
          .landing-contact-card { padding: 24px; }
          .landing-title { font-size: 34px; }
          .card-title { font-size: 24px; }
          .card-content { padding: 28px; }
        }

        #landing-resorts { scroll-margin-top: 24px; }
      `}</style>
    </div>
  );
}
