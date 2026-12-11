import React, { useEffect, useState } from "react";
import { Calendar, Users, Phone, Mail, MapPin, Star, Play, X, Check, ArrowLeft, Building2, Menu } from "lucide-react";
import ChatBot from "./ChatBot";
import { createBooking, getPropertyCatalog } from "./firebase";
import { PROPERTY_CATALOGS, PROPERTY_NAMES } from "./propertyCatalog";

function Navbar({ onBack, user, onLogout, onLogin }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`cv-nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="cv-nav-container">
        <button className="cv-back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          <span>All Resorts</span>
        </button>
        <div className="cv-logo">
          <div className="cv-logo-icon">CGR</div>
          <div className="cv-logo-text">
            <span className="cv-brand-name">ROSHAN'S CHENNAI GRAND</span>
            <span className="cv-brand-sub">RESIDENCY · CITY VIEW</span>
          </div>
        </div>
        <button
          className="cv-mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="city-primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <ul id="city-primary-navigation" className={`cv-nav-links ${menuOpen ? 'is-open' : ''}`}>
          <li><a href="#home" onClick={() => setMenuOpen(false)}>Home</a></li>
          <li><a href="#rooms" onClick={() => setMenuOpen(false)}>Rooms</a></li>
          <li className="nav-hide-mobile"><a href="#amenities" onClick={() => setMenuOpen(false)}>Amenities</a></li>
          <li className="nav-hide-mobile"><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a></li>
          <li>
            {user && (
              <div className="cv-user-info">
                <span className="cv-welcome-text">Welcome, {user.displayName || user.name || 'Guest'}</span>
                <button className="hv-logout-btn" onClick={onLogout}>Sign Out</button>
              </div>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="cv-hero" id="home">
      <div className="cv-hero-particles">
        {[...Array(15)].map((_, i) => (
          <div key={i} className={`cv-particle cv-particle-${i % 5}`} />
        ))}
      </div>
      <div className="cv-hero-lighting">
        <div className="lighting-gold" />
        <div className="lighting-blue" />
      </div>
      <div className="cv-hero-overlay" />
      <div className="cv-hero-content">
        <div className="cv-hero-badge">✦ Roshan's Premier Kodaikanal Retreat ✦</div>
        <h1 className="cv-hero-title">
          Urban Luxury in the<br />
          <span className="cv-gradient-text">Heart of Kodaikanal</span>
        </h1>
        <p className="cv-hero-description">
          Experience the pulse of the city from towering heights. Roshan's Chennai Grand Residency
          blends contemporary elegance with stunning panoramic city views.
        </p>
        <div className="cv-hero-features">
          <div className="cv-feature-item">
            <Check size={20} />
            <span>Rooms &amp; Cottages</span>
          </div>
          <div className="cv-feature-item">
            <Check size={20} />
            <span>Skyline Views</span>
          </div>
          <div className="cv-feature-item">
            <Check size={20} />
            <span>Urban Amenities</span>
          </div>
        </div>
        <a href="#rooms" className="cv-hero-cta">
          <span>Explore Rooms</span>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
      <div className="cv-scroll-indicator">
        <div className="cv-mouse" />
      </div>
    </section>
  );
}

// Pricing data per room type (per night, per room in INR)
function BookingPopup({ isOpen, onClose, roomTitle, maxRooms, pricePerNight, property }) {
  const today = new Date().toISOString().split('T')[0];

  const [bookingData, setBookingData] = useState({
    name: "", email: "", phone: "", checkin: "", checkout: "", rooms: "1", adults: "2", children: "0"
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const nights = (() => {
    if (!bookingData.checkin || !bookingData.checkout) return 0;
    const diff = new Date(bookingData.checkout) - new Date(bookingData.checkin);
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  })();

  const totalPrice = pricePerNight * nights * parseInt(bookingData.rooms || 1);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setErrors(prev => ({ ...prev, [name]: '' }));

    if (name === 'checkin') {
      setBookingData(prev => {
        const newState = { ...prev, checkin: value };
        if (!prev.checkout || new Date(prev.checkout) <= new Date(value)) {
          const next = new Date(value);
          next.setDate(next.getDate() + 1);
          newState.checkout = next.toISOString().split('T')[0];
        }
        return newState;
      });
      return;
    }
    setBookingData(prev => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errs = {};
    if (!bookingData.name.trim()) errs.name = 'Full name is required';
    if (!bookingData.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingData.email)) {
      errs.email = 'Enter a valid email address';
    }
    if (!bookingData.phone.trim()) {
      errs.phone = 'Phone number is required';
    } else if (!/^[+]?[\d\s\-()]{7,15}$/.test(bookingData.phone)) {
      errs.phone = 'Enter a valid phone number';
    }
    if (!bookingData.checkin) errs.checkin = 'Check-in date is required';
    if (!bookingData.checkout) errs.checkout = 'Check-out date is required';
    if (bookingData.checkin && bookingData.checkout &&
        new Date(bookingData.checkout) <= new Date(bookingData.checkin)) {
      errs.checkout = 'Check-out must be after check-in';
    }
    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const bookingDetails = {
        property: property || "Roshan's Chennai Grand Residency – City View",
        roomTitle,
        ...bookingData,
        estTotal: totalPrice
      };

      const availabilityCheck = await createBooking(bookingDetails, maxRooms);
      if (!availabilityCheck.success) {
        setErrors({ submit: availabilityCheck.error });
        setLoading(false);
        return;
      }

      // The Firestore trigger sends booking notifications server-side.
      setSuccess(true);
    } catch (error) {
      console.error("Could not submit booking:", error);
      setErrors({ submit: "Could not submit your booking. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setErrors({});
    setLoading(false);
    setBookingData({ name: "", email: "", phone: "", checkin: "", checkout: "", rooms: "1", adults: "2", children: "0" });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="cv-popup-overlay" onClick={(e) => e.target === e.currentTarget && handleClose()}>
      <div className="cv-popup-content">
        <button className="cv-popup-close" onClick={handleClose}><X size={22} /></button>

        {success ? (
          <div className="cv-booking-success">
            <div className="cv-success-icon-wrap">
              <div className="cv-success-ring" />
              <Check size={36} strokeWidth={2.5} />
            </div>
            <h3>Booking Confirmed! 🎉</h3>
            <p>Your reservation request has been sent. Our team will contact you shortly to confirm your stay.</p>
            <div className="cv-success-summary">
              <div className="cv-ss-row"><span>Room</span><strong>{roomTitle}</strong></div>
              <div className="cv-ss-row"><span>Check-in</span><strong>{new Date(bookingData.checkin).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong></div>
              <div className="cv-ss-row"><span>Check-out</span><strong>{new Date(bookingData.checkout).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong></div>
              <div className="cv-ss-row"><span>Duration</span><strong>{nights} Night{nights !== 1 ? 's' : ''}</strong></div>
              <div className="cv-ss-row cv-total-row"><span>Est. Total</span><strong>₹{totalPrice.toLocaleString('en-IN')}</strong></div>
            </div>
            <button className="cv-submit-btn" style={{ marginTop: '28px' }} onClick={handleClose}>Done</button>
          </div>
        ) : (
          <>
            <div className="cv-popup-header">
              <div className="cv-popup-header-icon">🏙️</div>
              <h3>Reserve Your Stay</h3>
              <p className="cv-popup-subtitle">{roomTitle}</p>
            </div>
            <div className="cv-popup-form">
              {/* Dates */}
              <div className="cv-form-row">
                <div className="cv-input-group">
                  <label>Check-in Date *</label>
                  <input type="date" name="checkin" min={today}
                    value={bookingData.checkin} onChange={handleInputChange}
                    className={errors.checkin ? 'cv-input-error' : ''} />
                  {errors.checkin && <span className="cv-field-error">{errors.checkin}</span>}
                </div>
                <div className="cv-input-group">
                  <label>Check-out Date *</label>
                  <input type="date" name="checkout"
                    min={bookingData.checkin || today}
                    value={bookingData.checkout} onChange={handleInputChange}
                    className={errors.checkout ? 'cv-input-error' : ''} />
                  {errors.checkout && <span className="cv-field-error">{errors.checkout}</span>}
                </div>
              </div>

              {/* Summary bar */}
              {nights > 0 && (
                <div className="cv-booking-summary-bar">
                  <div className="cv-bsb-item">
                    <span className="cv-bsb-label">Duration</span>
                    <span className="cv-bsb-value">🌙 {nights} Night{nights !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="cv-bsb-divider" />
                  <div className="cv-bsb-item">
                    <span className="cv-bsb-label">Rate</span>
                    <span className="cv-bsb-value">₹{pricePerNight.toLocaleString('en-IN')}/night</span>
                  </div>
                  <div className="cv-bsb-divider" />
                  <div className="cv-bsb-item">
                    <span className="cv-bsb-label">Est. Total</span>
                    <span className="cv-bsb-value cv-bsb-total">₹{totalPrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}

              {/* Rooms + Guests */}
              <div className="cv-form-row">
                <div className="cv-input-group">
                  <label>Number of Rooms *</label>
                  <select name="rooms" value={bookingData.rooms} onChange={handleInputChange}>
                    {[...Array(maxRooms)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} Room{i !== 0 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <div className="cv-input-group">
                  <label>Adults *</label>
                  <select name="adults" value={bookingData.adults} onChange={handleInputChange}>
                    {[...Array(6)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} Adult{i !== 0 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="cv-form-row">
                <div className="cv-input-group">
                  <label>Children</label>
                  <select name="children" value={bookingData.children} onChange={handleInputChange}>
                    {[...Array(4)].map((_, i) => (
                      <option key={i} value={i}>{i} Child{i !== 1 ? 'ren' : ''}</option>
                    ))}
                  </select>
                </div>
                <div className="cv-input-group" />
              </div>

              {/* Contact */}
              <div className="cv-form-section-label">Contact Information</div>
              <div className="cv-form-row">
                <div className="cv-input-group">
                  <label>Full Name *</label>
                  <input type="text" name="name" placeholder="John Doe"
                    value={bookingData.name} onChange={handleInputChange}
                    className={errors.name ? 'cv-input-error' : ''} />
                  {errors.name && <span className="cv-field-error">{errors.name}</span>}
                </div>
                <div className="cv-input-group">
                  <label>Email Address *</label>
                  <input type="email" name="email" placeholder="john@example.com"
                    value={bookingData.email} onChange={handleInputChange}
                    className={errors.email ? 'cv-input-error' : ''} />
                  {errors.email && <span className="cv-field-error">{errors.email}</span>}
                </div>
              </div>
              <div className="cv-form-row">
                <div className="cv-input-group">
                  <label>Phone Number *</label>
                  <input type="tel" name="phone" placeholder="+91 XXXXX XXXXX"
                    value={bookingData.phone} onChange={handleInputChange}
                    className={errors.phone ? 'cv-input-error' : ''} />
                  {errors.phone && <span className="cv-field-error">{errors.phone}</span>}
                </div>
                <div className="cv-input-group" />
              </div>

              {errors.submit && (
                <div className="cv-submit-error">{errors.submit}</div>
              )}

              <button className="cv-submit-btn" onClick={handleSubmit} disabled={loading}>
                {loading ? (
                  <><div className="cv-btn-spinner" /> Sending Request…</>
                ) : (
                  <><Check size={20} /> Confirm Reservation</>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function RoomCard({ item, onBookNow }) {
  return (
    <div className="cv-room-card">
      <div className="cv-room-image">
        <img src={item.image} alt={item.title} />
        <div className="cv-room-badge">
          <Star size={16} fill="currentColor" />
          <span>5.0</span>
        </div>
        <div className="cv-city-tag">🌆 City View</div>
      </div>
      <div className="cv-room-details">
        <h3 className="cv-room-title">{item.title}</h3>
        <p className="cv-room-desc">{item.description}</p>
        <p className="cv-room-desc">₹{Number(item.price).toLocaleString("en-IN")} / night</p>
        <div className="cv-room-footer">
          <button className="cv-book-btn" onClick={() => onBookNow(item)}>
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

function Rooms({ accommodations, onBookNow }) {
  return (
    <section className="cv-rooms-section" id="rooms">
      <div className="cv-section-header">
        <span className="cv-section-badge">OUR COLLECTION</span>
        <h2 className="cv-section-title">City-View Accommodations</h2>
        <p className="cv-section-subtitle">
          Premium rooms with breathtaking Kodaikanal panoramas
        </p>
      </div>
      <div className="cv-rooms-grid">
        {accommodations.map((item) => <RoomCard key={item.id} item={item} onBookNow={onBookNow} />)}
      </div>
    </section>
  );
}

function Amenities() {
  const amenities = [
    { icon: "📶", title: "High-Speed WiFi", desc: "Fiber-optic connectivity" },
    { icon: "🧹", title: "Daily Housekeeping", desc: "Impeccable service" },
    { icon: "🛁", title: "Premium Toiletries", desc: "Luxury bath amenities" },
  ];

  return (
    <section className="cv-amenities-section" id="amenities">
      <div className="cv-section-header">
        <span className="cv-section-badge">AMENITIES</span>
        <h2 className="cv-section-title">Urban Luxury Redefined</h2>
      </div>
      <div className="cv-amenities-grid">
        {amenities.map((item, i) => (
          <div key={i} className="cv-amenity-card">
            <div className="cv-amenity-icon">{item.icon}</div>
            <h4>{item.title}</h4>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="cv-footer" id="contact">
      <div className="cv-footer-content">
        <div className="cv-footer-brand">
          <h2>ROSHAN'S CHENNAI GRAND RESIDENCY</h2>
          <p>Your premier city-view luxury retreat in Kodaikanal</p>
        </div>
        <div className="cv-footer-info">
          <div className="cv-info-item">
            <MapPin size={20} />
            <span>No 02, Vilpatti Road, Naidupuram, Kodaikanal</span>
          </div>
          <div className="cv-info-item">
            <Phone size={20} />
            <span>+91 93421 06671 | +91 97890 58023</span>
          </div>
        </div>
        <div className="cv-footer-links">
          <a href="https://www.google.com/maps/search/No+02,+Vilpatti+Road,+Naidupuram,+Kodaikanal" target="_blank" rel="noreferrer" className="cv-footer-link">
            <MapPin size={18} />
            View on Google Maps
          </a>
          <a href="https://www.booking.com" target="_blank" rel="noreferrer" className="cv-footer-link cv-booking-link">
            Book on Booking.com
          </a>
        </div>
        <div className="cv-footer-bottom">
          <p>© 2025 Roshan's Chennai Grand Residency. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default function CityViewResidency({ onBack, user, onLogout, onLogin }) {
  const [accommodations, setAccommodations] = useState(PROPERTY_CATALOGS.city);
  const [booking, setBooking] = useState({ isOpen: false, roomTitle: "", maxRooms: 1, pricePerNight: 3000 });

  useEffect(() => {
    let active = true;
    getPropertyCatalog("city", PROPERTY_CATALOGS.city).then((items) => {
      if (active) setAccommodations(items);
    }).catch((error) => console.warn("Could not load updated room listings:", error));
    return () => { active = false; };
  }, []);

  const openBooking = (item) => setBooking({
    isOpen: true,
    roomTitle: item.title,
    maxRooms: Number(item.maxRooms) || 1,
    pricePerNight: Number(item.price) || 0,
  });

  const handleChatBookNow = (roomName) => {
    const item = accommodations.find((accommodation) => accommodation.title === roomName);
    if (item) openBooking(item);
  };

  useEffect(() => {
    document.documentElement.lang = "en";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="cv-app">
      <Navbar onBack={onBack} user={user} onLogout={onLogout} onLogin={onLogin} />
      <Hero />
      <Rooms accommodations={accommodations} onBookNow={openBooking} />
      <Amenities />
      <Footer />
      <ChatBot 
        onBookNow={handleChatBookNow} 
        propertyName="Roshan's Chennai Grand Residency"
        propertyLocation="No 02, Vilpatti Road, Naidupuram, Kodaikanal"
        googleMapsLink="https://www.google.com/maps/search/No+02,+Vilpatti+Road,+Naidupuram,+Kodaikanal"
      />
      <BookingPopup
        isOpen={booking.isOpen}
        onClose={() => setBooking((current) => ({ ...current, isOpen: false }))}
        roomTitle={booking.roomTitle}
        maxRooms={booking.maxRooms}
        pricePerNight={booking.pricePerNight}
        property={PROPERTY_NAMES.city}
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #1a1a1a;
          background: #ffffff;
          overflow-x: hidden;
        }

        .cv-app { min-height: 100vh; }

        /* Navbar */
        .cv-nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 1000;
          background: rgba(255,255,255,0.95);
          backdrop-filter: blur(20px);
          transition: all 0.3s ease;
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }

        .cv-nav.scrolled { box-shadow: 0 10px 40px rgba(0,0,0,0.08); }

        .cv-nav-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 16px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        .cv-back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          background: rgba(30, 80, 160, 0.08);
          border: 1px solid rgba(30, 80, 160, 0.15);
          border-radius: 30px;
          color: #1565c0;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          font-family: inherit;
          white-space: nowrap;
        }

        .cv-back-btn:hover {
          background: rgba(30, 80, 160, 0.15);
          transform: translateX(-2px);
        }

        .cv-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .cv-logo-icon {
          width: 44px;
          height: 44px;
          background: linear-gradient(135deg, #1565c0, #42a5f5);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: white;
          font-size: 16px;
          box-shadow: 0 4px 16px rgba(21, 101, 192, 0.3);
        }

        .cv-logo-text { display: flex; flex-direction: column; }

        .cv-brand-name {
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 1px;
          color: #1a1a1a;
        }

        .cv-brand-sub {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 2px;
          color: #1565c0;
        }

        .cv-nav-links {
          display: flex;
          gap: 36px;
          list-style: none;
        }

        .cv-mobile-menu-toggle {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          padding: 0;
          color: #1a1a1a;
          background: transparent;
          border: 1px solid rgba(0, 0, 0, 0.12);
          border-radius: 10px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .cv-nav-links a {
          color: #1a1a1a;
          text-decoration: none;
          font-weight: 500;
          font-size: 15px;
          position: relative;
          transition: color 0.3s;
        }

        .cv-nav-links a:hover { color: #1565c0; }

        .cv-nav-links a::after {
          content: '';
          position: absolute;
          bottom: -5px; left: 0;
          width: 0; height: 2px;
          background: #1565c0;
          transition: width 0.3s;
        }

        .cv-nav-links a:hover::after { width: 100%; }

        .hv-logout-btn {
          padding: 8px 18px;
          background: rgba(30, 80, 160, 0.08);
          border: 1px solid rgba(30, 80, 160, 0.2);
          border-radius: 20px;
          color: #1565c0;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s;
          font-family: inherit;
        }

        .hv-logout-btn:hover {
          background: rgba(30, 80, 160, 0.15);
          color: #1e88e5;
        }

        .cv-user-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .cv-welcome-text {
          font-size: 14px;
          font-weight: 500;
          color: #1a1a1a;
          border-right: 1px solid rgba(0,0,0,0.1);
          padding-right: 12px;
        }

        @media (max-width: 768px) {
          .cv-welcome-text {
            display: none;
          }
        }

        /* Premium Lighting & Particles */
        .cv-hero-particles {
          position: absolute;
          inset: 0;
          z-index: 1;
          overflow: hidden;
          pointer-events: none;
        }

        .cv-particle {
          position: absolute;
          border-radius: 50%;
          animation: cvFloat linear infinite;
          opacity: 0.2;
        }

        .cv-particle-0 { width: 10px; height: 10px; background: #d4af37; left: 10%; animation-duration: 20s; }
        .cv-particle-1 { width: 15px; height: 15px; background: #64b5f6; left: 30%; animation-duration: 25s; animation-delay: -5s; }
        .cv-particle-2 { width: 8px; height: 8px; background: #fff; left: 55%; animation-duration: 18s; animation-delay: -2s; }
        .cv-particle-3 { width: 12px; height: 12px; background: #d4af37; left: 80%; animation-duration: 22s; animation-delay: -10s; }
        .cv-particle-4 { width: 18px; height: 18px; background: #42a5f5; left: 95%; animation-duration: 30s; animation-delay: -7s; }

        @keyframes cvFloat {
          0% { transform: translateY(110vh) rotate(0deg); opacity: 0; }
          20% { opacity: 0.3; }
          80% { opacity: 0.3; }
          100% { transform: translateY(-20vh) rotate(360deg); opacity: 0; }
        }

        .cv-hero-lighting {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
        }

        .lighting-gold {
          position: absolute;
          top: -20%; left: -10%;
          width: 60%; height: 80%;
          background: radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, transparent 70%);
          filter: blur(80px);
          animation: pulseGold 10s ease-in-out infinite alternate;
        }

        .lighting-blue {
          position: absolute;
          bottom: -20%; right: -10%;
          width: 60%; height: 80%;
          background: radial-gradient(circle, rgba(66, 165, 245, 0.15) 0%, transparent 70%);
          filter: blur(80px);
          animation: pulseBlue 12s ease-in-out infinite alternate-reverse;
        }

        @keyframes pulseGold {
          from { transform: scale(1) translate(0, 0); opacity: 0.5; }
          to { transform: scale(1.2) translate(5%, 5%); opacity: 0.8; }
        }

        @keyframes pulseBlue {
          from { transform: scale(1) translate(0, 0); opacity: 0.5; }
          to { transform: scale(1.3) translate(-8%, -5%); opacity: 0.8; }
        }

        /* Hero */
        .cv-hero {
          position: relative;
          height: 100vh;
          padding-top: 76px;
          background: linear-gradient(135deg, #0a0f1e 0%, #0d2137 50%, #0a1628 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .cv-hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background: url('/naidupuram-view.png') center/cover;
          opacity: 0.4;
          filter: saturate(1.4) contrast(1.15);
          animation: cvSlowZoom 25s ease-in-out infinite alternate;
        }

        @keyframes cvSlowZoom {
          from { transform: scale(1); }
          to { transform: scale(1.15); }
        }

        .cv-hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(160deg, rgba(0, 5, 20, 0.45) 0%, rgba(0, 0, 0, 0.05) 50%, rgba(0, 2, 10, 0.65) 100%);
          backdrop-filter: blur(1px);
          z-index: 2;
        }

        .cv-hero-content {
          position: relative;
          z-index: 10;
          text-align: center;
          max-width: 900px;
          padding: 0 40px;
          animation: cvFadeInUp 1.2s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        @keyframes cvFadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .cv-hero-badge {
          display: inline-block;
          padding: 8px 24px;
          background: rgba(66, 165, 245, 0.12);
          border: 1px solid rgba(66, 165, 245, 0.3);
          border-radius: 40px;
          color: #90caf9;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          margin-bottom: 35px;
          backdrop-filter: blur(12px);
          text-transform: uppercase;
        }

        .cv-hero-title {
          font-family: 'Playfair Display', serif;
          font-size: 82px;
          font-weight: 700;
          color: white;
          line-height: 1.1;
          margin-bottom: 35px;
          letter-spacing: -3px;
          text-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }

        .cv-gradient-text {
          background: linear-gradient(135deg, #64b5f6, #42a5f5, #1565c0);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: block;
          margin-top: 10px;
        }

        .cv-hero-description {
          font-size: 21px;
          color: rgba(255,255,255,0.7);
          line-height: 1.6;
          margin-bottom: 45px;
          font-weight: 300;
          max-width: 750px;
          margin-left: auto;
          margin-right: auto;
        }

        .cv-hero-features {
          display: flex;
          gap: 50px;
          justify-content: center;
          margin-bottom: 55px;
        }

        .cv-feature-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: rgba(255,255,255,0.9);
          font-size: 15px;
          font-weight: 500;
        }

        .cv-feature-item svg { color: #64b5f6; }

        .cv-hero-cta {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 18px 40px;
          background: linear-gradient(135deg, #1565c0, #42a5f5);
          color: white;
          text-decoration: none;
          border-radius: 50px;
          font-weight: 600;
          font-size: 16px;
          transition: all 0.3s ease;
          box-shadow: 0 10px 40px rgba(21, 101, 192, 0.35);
        }

        .cv-hero-cta:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 50px rgba(21, 101, 192, 0.5);
        }

        .cv-scroll-indicator {
          position: absolute;
          bottom: 40px;
          left: 50%;
          transform: translateX(-50%);
        }

        .cv-mouse {
          width: 26px;
          height: 40px;
          border: 2px solid rgba(255,255,255,0.5);
          border-radius: 20px;
          position: relative;
        }

        .cv-mouse::before {
          content: '';
          width: 4px;
          height: 8px;
          background: rgba(255,255,255,0.7);
          border-radius: 2px;
          position: absolute;
          top: 8px;
          left: 50%;
          transform: translateX(-50%);
          animation: cvScroll 1.5s ease-in-out infinite;
        }

        @keyframes cvScroll {
          0%, 100% { top: 8px; opacity: 1; }
          50% { top: 20px; opacity: 0.3; }
        }

        /* Rooms Section */
        .cv-rooms-section {
          padding: 120px 40px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .cv-section-header {
          text-align: center;
          margin-bottom: 80px;
        }

        .cv-section-badge {
          display: inline-block;
          padding: 6px 16px;
          background: linear-gradient(135deg, rgba(21,101,192,0.1), rgba(66,165,245,0.1));
          border: 1px solid rgba(21,101,192,0.2);
          border-radius: 20px;
          color: #1565c0;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 2px;
          margin-bottom: 20px;
        }

        .cv-section-title {
          font-family: 'Playfair Display', serif;
          font-size: 48px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 20px;
          letter-spacing: -1px;
        }

        .cv-section-subtitle {
          font-size: 18px;
          color: #666;
          font-weight: 400;
        }

        .cv-rooms-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
          gap: 40px;
        }

        .cv-room-card {
          background: white;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 10px 60px rgba(0,0,0,0.08);
          transition: all 0.4s cubic-bezier(0.4,0,0.2,1);
          border: 1px solid rgba(21,101,192,0.05);
        }

        .cv-room-card:hover {
          transform: translateY(-12px);
          box-shadow: 0 20px 80px rgba(21,101,192,0.12);
          border-color: rgba(21,101,192,0.1);
        }

        .cv-room-image {
          position: relative;
          height: 280px;
          overflow: hidden;
        }

        .cv-room-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.4,0,0.2,1);
        }

        .cv-room-card:hover .cv-room-image img { transform: scale(1.08); }

        .cv-room-badge {
          position: absolute;
          top: 20px; right: 20px;
          background: rgba(255,255,255,0.95);
          backdrop-filter: blur(10px);
          padding: 8px 16px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 600;
          font-size: 14px;
          color: #1a1a1a;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }

        .cv-room-badge svg { color: #f4d03f; }

        .cv-city-tag {
          position: absolute;
          bottom: 20px; left: 20px;
          background: rgba(21, 101, 192, 0.85);
          backdrop-filter: blur(10px);
          padding: 6px 14px;
          border-radius: 20px;
          color: white;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .cv-room-details { padding: 32px; }

        .cv-room-title {
          font-size: 24px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 12px;
        }

        .cv-room-desc {
          font-size: 15px;
          color: #666;
          line-height: 1.7;
          margin-bottom: 24px;
        }

        .cv-room-footer { display: flex; }

        .cv-book-btn {
          width: 100%;
          padding: 16px 32px;
          background: linear-gradient(135deg, #1565c0, #42a5f5);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 15px;
          cursor: pointer;
          transition: all 0.3s;
          font-family: inherit;
        }

        .cv-book-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(21,101,192,0.4);
        }

        /* Amenities */
        .cv-amenities-section {
          padding: 120px 40px;
          background: linear-gradient(135deg, #f0f4ff, #ffffff);
          max-width: 100%;
        }

        .cv-amenities-section .cv-section-header {
          max-width: 1400px;
          margin: 0 auto 60px;
        }

        .cv-amenities-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 28px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .cv-amenity-card {
          background: white;
          padding: 36px 28px;
          border-radius: 20px;
          text-align: center;
          transition: all 0.3s;
          box-shadow: 0 4px 20px rgba(0,0,0,0.05);
          border: 1px solid rgba(21,101,192,0.06);
        }

        .cv-amenity-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 40px rgba(21,101,192,0.1);
          border-color: rgba(21,101,192,0.15);
        }

        .cv-amenity-icon { font-size: 44px; margin-bottom: 18px; }
        .cv-amenity-card h4 { font-size: 17px; font-weight: 600; color: #1a1a1a; margin-bottom: 10px; }
        .cv-amenity-card p { font-size: 14px; color: #666; }

        /* Popup */
        .cv-popup-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          padding: 20px;
          animation: cvFadeIn 0.3s ease-out;
        }

        @keyframes cvFadeIn { from { opacity: 0; } to { opacity: 1; } }

        .cv-popup-content {
          background: white;
          border-radius: 24px;
          max-width: 700px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 30px 90px rgba(0,0,0,0.3);
          animation: cvSlideUp 0.4s cubic-bezier(0.4,0,0.2,1);
        }

        @keyframes cvSlideUp {
          from { opacity: 0; transform: translateY(40px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .cv-popup-close {
          position: absolute;
          top: 24px; right: 24px;
          width: 40px; height: 40px;
          background: rgba(0,0,0,0.05);
          border: none;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s;
          z-index: 1;
        }

        .cv-popup-close:hover { background: rgba(0,0,0,0.1); transform: rotate(90deg); }

        .cv-popup-header {
          padding: 48px 48px 32px;
          border-bottom: 1px solid rgba(0,0,0,0.06);
        }

        .cv-popup-header h3 {
          font-family: 'Playfair Display', serif;
          font-size: 30px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 8px;
        }

        .cv-popup-subtitle { font-size: 16px; color: #1565c0; font-weight: 500; }

        .cv-popup-form { padding: 40px 48px; }

        .cv-form-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          margin-bottom: 24px;
        }

        .cv-input-group { display: flex; flex-direction: column; gap: 10px; }

        .cv-input-group label { font-size: 14px; font-weight: 600; color: #1a1a1a; }

        .cv-input-group input,
        .cv-input-group select {
          padding: 14px 18px;
          border: 2px solid rgba(0,0,0,0.08);
          border-radius: 12px;
          font-size: 15px;
          font-family: inherit;
          transition: all 0.3s;
          background: rgba(0,0,0,0.02);
        }

        .cv-input-group input:focus,
        .cv-input-group select:focus {
          outline: none;
          border-color: #1565c0;
          background: white;
          box-shadow: 0 0 0 4px rgba(21,101,192,0.1);
        }

        .cv-popup-header-icon { font-size: 36px; margin-bottom: 12px; }

        .cv-form-section-label {
          font-size: 13px;
          font-weight: 700;
          color: #1565c0;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin: 8px 0 16px;
          padding-top: 8px;
          border-top: 1px solid rgba(21,101,192,0.12);
        }

        /* Summary Bar */
        .cv-booking-summary-bar {
          display: flex;
          align-items: center;
          background: linear-gradient(135deg, rgba(21,101,192,0.07), rgba(66,165,245,0.05));
          border: 1px solid rgba(21,101,192,0.2);
          border-radius: 14px;
          padding: 16px 24px;
          margin-bottom: 24px;
          animation: cvFadeInUp 0.3s ease;
        }

        @keyframes cvFadeInUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .cv-bsb-item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .cv-bsb-label { font-size: 11px; font-weight: 600; color: #999; text-transform: uppercase; letter-spacing: 1px; }
        .cv-bsb-value { font-size: 15px; font-weight: 600; color: #1a1a1a; }
        .cv-bsb-total { color: #1565c0; font-size: 17px; }
        .cv-bsb-divider { width: 1px; height: 36px; background: rgba(21,101,192,0.2); }

        /* Field errors */
        .cv-input-group input.cv-input-error,
        .cv-input-group select.cv-input-error {
          border-color: #e53935;
          background: rgba(229,57,53,0.03);
        }

        .cv-field-error { font-size: 12px; color: #e53935; font-weight: 500; margin-top: -4px; }

        .cv-submit-error {
          background: rgba(229,57,53,0.08);
          border: 1px solid rgba(229,57,53,0.2);
          border-radius: 10px;
          padding: 14px 18px;
          font-size: 14px;
          color: #c62828;
          margin-top: 16px;
        }

        /* Button spinner */
        .cv-btn-spinner {
          width: 18px; height: 18px;
          border: 2.5px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: cvSpin 0.7s linear infinite;
          flex-shrink: 0;
        }

        @keyframes cvSpin { to { transform: rotate(360deg); } }

        /* Success screen */
        .cv-booking-success {
          padding: 60px 48px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .cv-success-icon-wrap {
          position: relative;
          width: 80px; height: 80px;
          display: flex; align-items: center; justify-content: center;
          color: #1565c0;
          margin-bottom: 8px;
        }

        .cv-success-ring {
          position: absolute; inset: 0;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(21,101,192,0.1), rgba(66,165,245,0.08));
          border: 2px solid rgba(21,101,192,0.3);
          animation: cvPopIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes cvPopIn {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .cv-booking-success h3 { font-size: 28px; font-weight: 700; color: #1a1a1a; }
        .cv-booking-success > p { font-size: 15px; color: #666; max-width: 340px; line-height: 1.6; }

        .cv-success-summary {
          width: 100%;
          background: #f5f8ff;
          border-radius: 16px;
          overflow: hidden;
          margin-top: 8px;
        }

        .cv-ss-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 24px;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          font-size: 14px;
        }

        .cv-ss-row:last-child { border-bottom: none; }
        .cv-ss-row span { color: #888; }
        .cv-ss-row strong { color: #1a1a1a; font-weight: 600; }

        .cv-total-row {
          background: linear-gradient(135deg, rgba(21,101,192,0.07), rgba(66,165,245,0.05));
        }

        .cv-total-row span { color: #1565c0; font-weight: 600; }
        .cv-total-row strong { color: #1565c0; font-size: 17px; }

        .cv-submit-btn {
          width: 100%;
          padding: 18px 32px;
          background: linear-gradient(135deg, #1565c0, #42a5f5);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s;
          margin-top: 32px;
          font-family: inherit;
        }

        .cv-submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 40px rgba(21,101,192,0.4);
        }

        .cv-submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }

        /* Footer */
        .cv-footer {
          background: linear-gradient(135deg, #0a0f1e, #0d2137);
          color: white;
          padding: 90px 40px 60px;
        }

        .cv-footer-content { max-width: 1400px; margin: 0 auto; }

        .cv-footer-brand { text-align: center; margin-bottom: 50px; }

        .cv-footer-brand h2 {
          font-family: 'Playfair Display', serif;
          font-size: 26px;
          font-weight: 700;
          margin-bottom: 12px;
          background: linear-gradient(135deg, #42a5f5, #64b5f6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .cv-footer-brand p { color: rgba(255,255,255,0.5); font-size: 15px; }

        .cv-footer-info {
          display: flex;
          flex-direction: column;
          gap: 20px;
          align-items: center;
          margin-bottom: 40px;
        }

        .cv-info-item {
          display: flex;
          align-items: center;
          gap: 12px;
          color: rgba(255,255,255,0.75);
          font-size: 15px;
        }

        .cv-info-item svg { color: #42a5f5; }

        .cv-footer-links {
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 50px;
        }

        .cv-footer-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 28px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 50px;
          color: white;
          text-decoration: none;
          font-weight: 500;
          font-size: 14px;
          transition: all 0.3s;
        }

        .cv-footer-link:hover {
          background: rgba(66,165,245,0.15);
          border-color: rgba(66,165,245,0.4);
          transform: translateY(-2px);
        }

        .cv-booking-link {
          background: linear-gradient(135deg, #1565c0, #42a5f5);
          border: none;
        }

        .cv-booking-link:hover { box-shadow: 0 8px 30px rgba(21,101,192,0.4); }

        .cv-footer-bottom {
          text-align: center;
          padding-top: 40px;
          border-top: 1px solid rgba(255,255,255,0.08);
        }

        .cv-footer-bottom p { color: rgba(255,255,255,0.3); font-size: 14px; }

        /* Responsive */
        @media (max-width: 1024px) {
          .cv-hero-title { font-size: 56px; }
          .cv-section-title { font-size: 40px; }
          .cv-nav-links { gap: 20px; }
        }

        @media (max-width: 768px) {
          .cv-nav-container { position: relative; padding: 12px 16px; gap: 10px; }
          .cv-nav-links {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            flex-direction: column;
            gap: 0;
            padding: 8px 20px 16px;
            background: rgba(255, 255, 255, 0.98);
            border-top: 1px solid rgba(0, 0, 0, 0.05);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
          }
          .cv-nav-links.is-open { display: flex; }
          .cv-nav-links li { padding: 10px 0; }
          .cv-nav-links a { display: block; font-size: 15px; }
          .cv-mobile-menu-toggle { display: flex; }
          .cv-logo { min-width: 0; margin-right: auto; gap: 8px; }
          .cv-logo-text { min-width: 0; overflow: hidden; }
          .cv-brand-name, .cv-brand-sub { white-space: nowrap; }
          .cv-brand-name { overflow: hidden; text-overflow: ellipsis; }
          .cv-brand-sub { overflow: hidden; text-overflow: ellipsis; }
          .cv-hero-title { font-size: 38px; }
          .cv-hero-description { font-size: 16px; }
          .cv-hero-features { flex-direction: column; gap: 16px; align-items: center; }
          .cv-rooms-section, .cv-amenities-section { padding: 80px 24px; }
          .cv-section-title { font-size: 32px; }
          .cv-rooms-grid { grid-template-columns: 1fr; }
          .cv-form-row { grid-template-columns: 1fr; }
          .cv-popup-header, .cv-popup-form { padding: 28px 24px; }
          .cv-brand-name { font-size: 12px; }
        }

        @media (max-width: 480px) {
          .cv-hero-title { font-size: 30px; }
          .cv-back-btn span { display: none; }
          .cv-back-btn { width: 40px; height: 40px; justify-content: center; padding: 0; flex-shrink: 0; }
          .cv-brand-name { font-size: 11px; }
          .cv-brand-sub { font-size: 9px; letter-spacing: 1px; }
        }
      `}</style>
    </div>
  );
}
