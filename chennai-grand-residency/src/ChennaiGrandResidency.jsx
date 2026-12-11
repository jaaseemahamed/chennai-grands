import React, { useEffect, useState } from "react";
import { Calendar, Users, Phone, Mail, MapPin, Star, Play, X, Check, ArrowLeft, Menu } from "lucide-react";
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
    <nav className={scrolled ? 'scrolled' : ''}>
      <div className="nav-container">
        {onBack && (
          <button className="hv-back-btn" onClick={onBack}>
            <ArrowLeft size={18} />
            <span>All Resorts</span>
          </button>
        )}
        <div className="logo">
          <div className="logo-icon">CGR</div>
          <div className="logo-text">
            <span className="brand-name">CHENNAI GRAND</span>
            <span className="brand-sub">RESIDENCY · HILL &amp; MOUNTAIN VIEW</span>
          </div>
        </div>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <ul id="primary-navigation" className={`nav-links ${menuOpen ? "is-open" : ""}`}>
          <li><a href="#home" onClick={() => setMenuOpen(false)}>Home</a></li>
          <li><a href="#rooms" onClick={() => setMenuOpen(false)}>Rooms</a></li>
          <li className="nav-hide-mobile"><a href="#amenities" onClick={() => setMenuOpen(false)}>Amenities</a></li>
          <li className="nav-hide-mobile"><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a></li>
          <li>
            {user && (
              <div className="user-info">
                <span className="welcome-text">Welcome, {user.displayName || user.name || 'Guest'}</span>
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
    <section className="hero" id="home">
      <div className="hero-particles">
        {[...Array(15)].map((_, i) => (
          <div key={i} className={`particle particle-${i % 5}`} />
        ))}
      </div>
      <div className="hero-lighting">
        <div className="lighting-gold" />
        <div className="lighting-mountain-blue" />
      </div>
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <div className="hero-badge">✦ Premier Kodaikanal Hill &amp; Mountain Retreat ✦</div>
        <h1 className="hero-title">
          Experience Luxury in the<br />
          <span className="gradient-text">Heart of Hills</span>
        </h1>
        <p className="hero-description">
          Immerse yourself in the perfect blend of comfort and elegance amidst Kodaikanal's scenic beauty.
          Your unforgettable mountain escape awaits.
        </p>
        <div className="hero-features">
          <div className="feature-item">
            <Check size={20} />
            <span>Rooms &amp; Cottages</span>
          </div>
          <div className="feature-item">
            <Check size={20} />
            <span>Mountain Views</span>
          </div>
          <div className="feature-item">
            <Check size={20} />
            <span>Modern Amenities</span>
          </div>
        </div>
        <a href="#rooms" className="hero-cta">
          <span>Explore Rooms</span>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
      <div className="scroll-indicator">
        <div className="mouse"></div>
      </div>
    </section>
  );
}

// Pricing data per room type (per night, per room in INR)
function BookingPopup({ isOpen, onClose, roomTitle, maxRooms, pricePerNight, property }) {
  const today = new Date().toISOString().split('T')[0];

  const [bookingData, setBookingData] = useState({
    name: "",
    email: "",
    phone: "",
    checkin: "",
    checkout: "",
    rooms: "1",
    adults: "2",
    children: "0"
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Derived calculations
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
      // Auto-advance checkout to at least checkin + 1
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
        property: property || PROPERTY_NAMES.hill,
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
    <div className="popup-overlay" onClick={(e) => e.target === e.currentTarget && handleClose()}>
      <div className="popup-content">
        <button className="popup-close" onClick={handleClose}><X size={22} /></button>

        {success ? (
          /* ── Success Screen ── */
          <div className="booking-success">
            <div className="success-icon-wrap">
              <div className="success-ring" />
              <Check size={36} strokeWidth={2.5} />
            </div>
            <h3>Booking Confirmed! 🎉</h3>
            <p>Your reservation request has been sent. Our team will contact you shortly to confirm your stay.</p>
            <div className="success-summary">
              <div className="ss-row"><span>Room</span><strong>{roomTitle}</strong></div>
              <div className="ss-row"><span>Check-in</span><strong>{new Date(bookingData.checkin).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong></div>
              <div className="ss-row"><span>Check-out</span><strong>{new Date(bookingData.checkout).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong></div>
              <div className="ss-row"><span>Duration</span><strong>{nights} Night{nights !== 1 ? 's' : ''}</strong></div>
              <div className="ss-row total-row"><span>Est. Total</span><strong>₹{totalPrice.toLocaleString('en-IN')}</strong></div>
            </div>
            <button className="submit-btn" style={{ marginTop: '28px' }} onClick={handleClose}>Done</button>
          </div>
        ) : (
          /* ── Booking Form ── */
          <>
            <div className="popup-header">
              <div className="popup-header-icon">🏨</div>
              <h3>Reserve Your Stay</h3>
              <p className="popup-subtitle">{roomTitle}</p>
            </div>

            <div className="popup-form">
              {/* Dates row */}
              <div className="form-row">
                <div className="input-group">
                  <label>Check-in Date *</label>
                  <input type="date" name="checkin" min={today}
                    value={bookingData.checkin} onChange={handleInputChange}
                    className={errors.checkin ? 'input-error' : ''} />
                  {errors.checkin && <span className="field-error">{errors.checkin}</span>}
                </div>
                <div className="input-group">
                  <label>Check-out Date *</label>
                  <input type="date" name="checkout"
                    min={bookingData.checkin || today}
                    value={bookingData.checkout} onChange={handleInputChange}
                    className={errors.checkout ? 'input-error' : ''} />
                  {errors.checkout && <span className="field-error">{errors.checkout}</span>}
                </div>
              </div>

              {/* Night + Price summary bar */}
              {nights > 0 && (
                <div className="booking-summary-bar">
                  <div className="bsb-item">
                    <span className="bsb-label">Duration</span>
                    <span className="bsb-value">🌙 {nights} Night{nights !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="bsb-divider" />
                  <div className="bsb-item">
                    <span className="bsb-label">Rate</span>
                    <span className="bsb-value">₹{pricePerNight.toLocaleString('en-IN')}/night</span>
                  </div>
                  <div className="bsb-divider" />
                  <div className="bsb-item">
                    <span className="bsb-label">Est. Total</span>
                    <span className="bsb-value bsb-total">₹{totalPrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}

              {/* Rooms + Guests */}
              <div className="form-row">
                <div className="input-group">
                  <label>Number of Rooms *</label>
                  <select name="rooms" value={bookingData.rooms} onChange={handleInputChange}>
                    {[...Array(maxRooms)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} Room{i !== 0 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>Adults *</label>
                  <select name="adults" value={bookingData.adults} onChange={handleInputChange}>
                    {[...Array(6)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} Adult{i !== 0 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>Children</label>
                  <select name="children" value={bookingData.children} onChange={handleInputChange}>
                    {[...Array(4)].map((_, i) => (
                      <option key={i} value={i}>{i} Child{i !== 1 ? 'ren' : ''}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group" />
              </div>

              {/* Contact */}
              <div className="form-section-label">Contact Information</div>
              <div className="form-row">
                <div className="input-group">
                  <label>Full Name *</label>
                  <input type="text" name="name" placeholder="John Doe"
                    value={bookingData.name} onChange={handleInputChange}
                    className={errors.name ? 'input-error' : ''} />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className="input-group">
                  <label>Email Address *</label>
                  <input type="email" name="email" placeholder="john@example.com"
                    value={bookingData.email} onChange={handleInputChange}
                    className={errors.email ? 'input-error' : ''} />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="input-group">
                  <label>Phone Number *</label>
                  <input type="tel" name="phone" placeholder="+91 XXXXX XXXXX"
                    value={bookingData.phone} onChange={handleInputChange}
                    className={errors.phone ? 'input-error' : ''} />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
                <div className="input-group" />
              </div>

              {errors.submit && (
                <div className="submit-error">{errors.submit}</div>
              )}

              <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
                {loading ? (
                  <><div className="btn-spinner" /> Sending Request…</>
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
    <div className="room-card">
      <div className="room-image">
        <img src={item.image} alt={item.title} />
        <div className="room-badge">
          <Star size={16} fill="currentColor" />
          <span>5.0</span>
        </div>
        {item.videoUrl && (
          <a href={item.videoUrl} className="video-btn" target="_blank" rel="noreferrer">
            <Play size={20} />
          </a>
        )}
      </div>
      <div className="room-details">
        <h3 className="room-title">{item.title}</h3>
        <p className="room-desc">{item.description}</p>
        <p className="room-desc">₹{Number(item.price).toLocaleString("en-IN")} / night</p>
        <div className="room-footer">
          <button className="book-btn" onClick={() => onBookNow(item)}>
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

function Rooms({ accommodations, onBookNow }) {
  return (
    <section className="rooms-section" id="rooms">
      <div className="section-header">
        <span className="section-badge">OUR COLLECTION</span>
        <h2 className="section-title">Handpicked Accommodations</h2>
        <p className="section-subtitle">
          Choose from our carefully curated rooms and cottages
        </p>
      </div>
      <div className="rooms-grid">
        {accommodations.map((item) => <RoomCard key={item.id} item={item} onBookNow={onBookNow} />)}
      </div>
    </section>
  );
}

function Amenities() {
  const amenities = [
    { icon: "🏔️", title: "Mountain Views", desc: "Panoramic vistas" },
    { icon: "📶", title: "High-Speed WiFi", desc: "Stay connected" },
    { icon: "🍽️", title: "In-Room Dining", desc: "24/7 service" },
    { icon: "🅿️", title: "Free Parking", desc: "Secure parking" },
    { icon: "🧹", title: "Daily Housekeeping", desc: "Impeccable service" },
    { icon: "🛁", title: "Premium Toiletries", desc: "Luxury amenities" }
  ];

  return (
    <section className="amenities-section" id="amenities">
      <div className="section-header">
        <span className="section-badge">AMENITIES</span>
        <h2 className="section-title">Designed for Comfort</h2>
      </div>
      <div className="amenities-grid">
        {amenities.map((item, i) => (
          <div key={i} className="amenity-card">
            <div className="amenity-icon">{item.icon}</div>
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
    <footer id="contact">
      <div className="footer-content">
        <div className="footer-brand">
          <h2>CHENNAI GRAND RESIDENCY</h2>
          <p>Your premium mountain escape in Kodaikanal</p>
        </div>
        <div className="footer-info">
          <div className="info-item">
            <MapPin size={20} />
            <span>Near Manorama Building, Pachamarathu Odai, Naidupuram, Kodaikanal</span>
          </div>
          <div className="info-item">
            <Phone size={20} />
            <span>+91 93421 066710 | +91 97890 58023</span>
          </div>
        </div>
        <div className="footer-links">
          <a href="https://maps.app.goo.gl/y2HpCeBNegftkiMfA" target="_blank" rel="noreferrer" className="footer-link">
            <MapPin size={18} />
            View on Google Maps
          </a>
          <a href="https://www.booking.com/hotel/in/chennai-grand-residency-kodaikanal.en-gb.html" target="_blank" rel="noreferrer" className="footer-link booking-link">
            Book on Booking.com
          </a>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 Chennai Grand Residency. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default function ChennaiGrandResidency({ onBack, user, onLogout, onLogin }) {
  const [accommodations, setAccommodations] = useState(PROPERTY_CATALOGS.hill);
  const [booking, setBooking] = useState({ isOpen: false, roomTitle: "", maxRooms: 1, pricePerNight: 3000 });

  useEffect(() => {
    let active = true;
    getPropertyCatalog("hill", PROPERTY_CATALOGS.hill).then((items) => {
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
  }, []);

  return (
    <div className="app">
      <Navbar onBack={onBack} user={user} onLogout={onLogout} onLogin={onLogin} />
      <Hero />
      <Rooms accommodations={accommodations} onBookNow={openBooking} />
      <Amenities />
      <Footer />
      <ChatBot 
        onBookNow={handleChatBookNow} 
        propertyName="Chennai Grand Residency"
        propertyLocation="Near Manorama Building, Pachamarathu Odai, Naidupuram, Kodaikanal"
        googleMapsLink="https://maps.app.goo.gl/y2HpCeBNegftkiMfA"
      />
      <BookingPopup
        isOpen={booking.isOpen}
        onClose={() => setBooking((current) => ({ ...current, isOpen: false }))}
        roomTitle={booking.roomTitle}
        maxRooms={booking.maxRooms}
        pricePerNight={booking.pricePerNight}
        property={PROPERTY_NAMES.hill}
      />

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          color: #1a1a1a;
          background: #ffffff;
          overflow-x: hidden;
          overflow-y: auto;
          min-height: 100vh;
        }

        .app {
          min-height: 100vh;
          padding-bottom: 0;
        }

        /* Navbar */
        nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          transition: all 0.3s ease;
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }

        nav.scrolled {
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
        }

        .nav-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 18px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .hv-back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          background: rgba(212, 175, 55, 0.08);
          border: 1px solid rgba(212, 175, 55, 0.2);
          border-radius: 30px;
          color: #b8942a;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          font-family: inherit;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .hv-back-btn:hover {
          background: rgba(212, 175, 55, 0.15);
          transform: translateX(-2px);
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #d4af37, #f4d03f);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: #1a1a1a;
          font-size: 18px;
        }

        .logo-text {
          display: flex;
          flex-direction: column;
        }

        .brand-name {
          font-size: 18px;
          font-weight: 700;
          letter-spacing: 1px;
          color: #1a1a1a;
        }

        .brand-sub {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 2px;
          color: #666;
        }

        .nav-links {
          display: flex;
          gap: 40px;
          list-style: none;
        }

        .mobile-menu-toggle {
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

        .nav-links a {
          color: #1a1a1a;
          text-decoration: none;
          font-weight: 500;
          font-size: 15px;
          position: relative;
          transition: color 0.3s;
        }

        .nav-links a:hover {
          color: #d4af37;
        }

        .nav-links a::after {
          content: '';
          position: absolute;
          bottom: -5px;
          left: 0;
          width: 0;
          height: 2px;
          background: #d4af37;
          transition: width 0.3s;
        }

        .nav-links a:hover::after {
          width: 100%;
        }

        .hv-logout-btn {
          padding: 8px 18px;
          background: rgba(212, 175, 55, 0.08);
          border: 1px solid rgba(212, 175, 55, 0.2);
          border-radius: 20px;
          color: #b8942a;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s;
          font-family: inherit;
        }

        .hv-logout-btn:hover {
          background: rgba(212, 175, 55, 0.15);
          color: #d4af37;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .welcome-text {
          font-size: 14px;
          font-weight: 500;
          color: #1a1a1a;
          border-right: 1px solid rgba(0,0,0,0.1);
          padding-right: 12px;
        }

        @media (max-width: 768px) {
          .welcome-text {
            display: none;
          }
        }

        /* Premium Lighting & Particles */
        .hero-particles {
          position: absolute;
          inset: 0;
          z-index: 1;
          overflow: hidden;
          pointer-events: none;
        }

        .particle {
          position: absolute;
          border-radius: 50%;
          animation: floatEffect linear infinite;
          opacity: 0.2;
        }

        .particle-0 { width: 10px; height: 10px; background: #d4af37; left: 15%; animation-duration: 22s; }
        .particle-1 { width: 12px; height: 12px; background: #64b5f6; left: 35%; animation-duration: 28s; animation-delay: -7s; }
        .particle-2 { width: 6px; height: 6px; background: #fff; left: 60%; animation-duration: 20s; animation-delay: -3s; }
        .particle-3 { width: 14px; height: 14px; background: #d4af37; left: 75%; animation-duration: 24s; animation-delay: -12s; }
        .particle-4 { width: 16px; height: 16px; background: #42a5f5; left: 90%; animation-duration: 32s; animation-delay: -5s; }

        @keyframes floatEffect {
          0% { transform: translateY(110vh) rotate(0deg); opacity: 0; }
          20% { opacity: 0.25; }
          80% { opacity: 0.25; }
          100% { transform: translateY(-20vh) rotate(360deg); opacity: 0; }
        }

        .hero-lighting {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
        }

        .lighting-gold {
          position: absolute;
          top: -15%; left: -5%;
          width: 55%; height: 75%;
          background: radial-gradient(circle, rgba(212, 175, 55, 0.12) 0%, transparent 65%);
          filter: blur(70px);
          animation: pulseGold 12s ease-in-out infinite alternate;
        }

        .lighting-mountain-blue {
          position: absolute;
          bottom: -15%; right: -5%;
          width: 55%; height: 75%;
          background: radial-gradient(circle, rgba(74, 144, 217, 0.12) 0%, transparent 65%);
          filter: blur(70px);
          animation: pulseBlue 14s ease-in-out infinite alternate-reverse;
        }

        @keyframes pulseGold {
          from { transform: scale(1) translate(0, 0); opacity: 0.4; }
          to { transform: scale(1.15) translate(3%, 4%); opacity: 0.7; }
        }

        @keyframes pulseBlue {
          from { transform: scale(1) translate(0, 0); opacity: 0.4; }
          to { transform: scale(1.2) translate(-5%, -3%); opacity: 0.7; }
        }

        /* Hero */
        .hero {
          position: relative;
          height: 100vh;
          padding-top: 84px;
          background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url('/city-background.png') center/cover;
          opacity: 0.45;
          filter: saturate(1.3) contrast(1.1);
          animation: slowZoom 25s ease-in-out infinite alternate;
        }

        @keyframes slowZoom {
          from { transform: scale(1); }
          to { transform: scale(1.15); }
        }

        .hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(160deg, rgba(0, 10, 20, 0.5) 0%, rgba(0, 0, 0, 0.1) 50%, rgba(15, 10, 0, 0.6) 100%);
          backdrop-filter: blur(1px);
          z-index: 2;
        }

        .hero-content {
          position: relative;
          z-index: 10;
          text-align: center;
          max-width: 900px;
          padding: 0 40px;
          animation: fadeInUp 1.2s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hero-badge {
          display: inline-block;
          padding: 8px 24px;
          background: rgba(212, 175, 55, 0.12);
          border: 1px solid rgba(212, 175, 55, 0.3);
          border-radius: 40px;
          color: #f4d03f;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          margin-bottom: 35px;
          backdrop-filter: blur(12px);
          text-transform: uppercase;
        }

        .hero-title {
          font-family: 'Playfair Display', serif;
          font-size: 82px;
          font-weight: 700;
          color: white;
          line-height: 1.1;
          margin-bottom: 35px;
          letter-spacing: -3px;
          text-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }

        .gradient-text {
          background: linear-gradient(135deg, #f4d03f, #d4af37, #f4d03f);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: block;
          margin-top: 10px;
        }

        .hero-description {
          font-size: 21px;
          color: rgba(255, 255, 255, 0.75);
          line-height: 1.6;
          margin-bottom: 45px;
          font-weight: 300;
          max-width: 750px;
          margin-left: auto;
          margin-right: auto;
        }

        .hero-features {
          display: flex;
          gap: 50px;
          justify-content: center;
          margin-bottom: 55px;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: rgba(255, 255, 255, 0.9);
          font-size: 15px;
          font-weight: 500;
        }

        .feature-item svg {
          color: #d4af37;
        }

        .hero-cta {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 18px 40px;
          background: linear-gradient(135deg, #d4af37, #f4d03f);
          color: #1a1a1a;
          text-decoration: none;
          border-radius: 50px;
          font-weight: 600;
          font-size: 16px;
          transition: all 0.3s ease;
          box-shadow: 0 10px 40px rgba(212, 175, 55, 0.3);
        }

        .hero-cta:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 50px rgba(212, 175, 55, 0.4);
        }

        .scroll-indicator {
          position: absolute;
          bottom: 40px;
          left: 50%;
          transform: translateX(-50%);
        }

        .mouse {
          width: 26px;
          height: 40px;
          border: 2px solid rgba(255, 255, 255, 0.5);
          border-radius: 20px;
          position: relative;
        }

        .mouse::before {
          content: '';
          width: 4px;
          height: 8px;
          background: rgba(255, 255, 255, 0.7);
          border-radius: 2px;
          position: absolute;
          top: 8px;
          left: 50%;
          transform: translateX(-50%);
          animation: scroll 1.5s ease-in-out infinite;
        }

        @keyframes scroll {
          0%, 100% { top: 8px; opacity: 1; }
          50% { top: 20px; opacity: 0.3; }
        }

        /* Rooms Section */
        .rooms-section {
          padding: 120px 40px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .section-header {
          text-align: center;
          margin-bottom: 80px;
        }

        .section-badge {
          display: inline-block;
          padding: 6px 16px;
          background: linear-gradient(135deg, rgba(212, 175, 55, 0.1), rgba(244, 208, 63, 0.1));
          border: 1px solid rgba(212, 175, 55, 0.2);
          border-radius: 20px;
          color: #d4af37;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 2px;
          margin-bottom: 20px;
        }

        .section-title {
          font-size: 48px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 20px;
          letter-spacing: -1px;
        }

        .section-subtitle {
          font-size: 18px;
          color: #666;
          font-weight: 400;
        }

        .rooms-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
          gap: 40px;
        }

        .room-card {
          background: white;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 10px 60px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .room-card:hover {
          transform: translateY(-12px);
          box-shadow: 0 20px 80px rgba(0, 0, 0, 0.12);
        }

        .room-image {
          position: relative;
          height: 280px;
          overflow: hidden;
        }

        .room-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .room-card:hover .room-image img {
          transform: scale(1.08);
        }

        .room-badge {
          position: absolute;
          top: 20px;
          right: 20px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          padding: 8px 16px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 600;
          font-size: 14px;
          color: #1a1a1a;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .room-badge svg {
          color: #d4af37;
        }

        .video-btn {
          position: absolute;
          bottom: 20px;
          right: 20px;
          width: 56px;
          height: 56px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #1a1a1a;
          transition: all 0.3s;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        }

        .video-btn:hover {
          transform: scale(1.1);
          background: #d4af37;
          color: white;
        }

        .room-details {
          padding: 32px;
        }

        .room-title {
          font-size: 26px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 16px;
        }

        .room-desc {
          font-size: 15px;
          color: #666;
          line-height: 1.7;
          margin-bottom: 28px;
        }

        .room-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .book-btn {
          width: 100%;
          padding: 16px 32px;
          background: linear-gradient(135deg, #d4af37, #f4d03f);
          color: #1a1a1a;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 15px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .book-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(212, 175, 55, 0.4);
        }

        /* Amenities */
        .amenities-section {
          padding: 120px 40px;
          background: linear-gradient(135deg, #f8f9fa, #ffffff);
          max-width: 1400px;
          margin: 0 auto;
        }

        .amenities-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 32px;
        }

        .amenity-card {
          background: white;
          padding: 40px 32px;
          border-radius: 20px;
          text-align: center;
          transition: all 0.3s;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }

        .amenity-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.1);
        }

        .amenity-icon {
          font-size: 48px;
          margin-bottom: 20px;
        }

        .amenity-card h4 {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 12px;
        }

        .amenity-card p {
          font-size: 14px;
          color: #666;
        }

        /* Popup */
        .popup-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          padding: 20px;
          animation: fadeIn 0.3s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .popup-content {
          background: white;
          border-radius: 24px;
          max-width: 700px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 30px 90px rgba(0, 0, 0, 0.3);
          animation: slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(40px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .popup-close {
          position: absolute;
          top: 24px;
          right: 24px;
          width: 40px;
          height: 40px;
          background: rgba(0, 0, 0, 0.05);
          border: none;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s;
          z-index: 1;
        }

        .popup-close:hover {
          background: rgba(0, 0, 0, 0.1);
          transform: rotate(90deg);
        }

        .popup-header {
          padding: 48px 48px 32px;
          border-bottom: 1px solid rgba(0, 0, 0, 0.06);
        }

        .popup-header h3 {
          font-size: 32px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 8px;
        }

        .popup-subtitle {
          font-size: 16px;
          color: #666;
          font-weight: 500;
        }

        .popup-form {
          padding: 40px 48px;
        }

        .form-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          margin-bottom: 24px;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .input-group label {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .input-group input,
        .input-group select {
          padding: 14px 18px;
          border: 2px solid rgba(0, 0, 0, 0.08);
          border-radius: 12px;
          font-size: 15px;
          font-family: inherit;
          transition: all 0.3s;
          background: rgba(0, 0, 0, 0.02);
        }

        .input-group input:focus,
        .input-group select:focus {
          outline: none;
          border-color: #d4af37;
          background: white;
          box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.1);
        }

        .popup-header-icon {
          font-size: 36px;
          margin-bottom: 12px;
        }

        .form-section-label {
          font-size: 13px;
          font-weight: 700;
          color: #d4af37;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin: 8px 0 16px;
          padding-top: 8px;
          border-top: 1px solid rgba(212, 175, 55, 0.15);
        }

        /* Night + Price Summary Bar */
        .booking-summary-bar {
          display: flex;
          align-items: center;
          background: linear-gradient(135deg, rgba(212, 175, 55, 0.08), rgba(244, 208, 63, 0.06));
          border: 1px solid rgba(212, 175, 55, 0.25);
          border-radius: 14px;
          padding: 16px 24px;
          margin-bottom: 24px;
          gap: 0;
          animation: fadeInUp 0.3s ease;
        }

        .bsb-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .bsb-label {
          font-size: 11px;
          font-weight: 600;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .bsb-value {
          font-size: 15px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .bsb-total {
          color: #c8941f;
          font-size: 17px;
        }

        .bsb-divider {
          width: 1px;
          height: 36px;
          background: rgba(212, 175, 55, 0.25);
        }

        /* Field-level errors */
        .input-group input.input-error,
        .input-group select.input-error {
          border-color: #e53935;
          background: rgba(229, 57, 53, 0.03);
        }

        .field-error {
          font-size: 12px;
          color: #e53935;
          font-weight: 500;
          margin-top: -4px;
        }

        .submit-error {
          background: rgba(229, 57, 53, 0.08);
          border: 1px solid rgba(229, 57, 53, 0.2);
          border-radius: 10px;
          padding: 14px 18px;
          font-size: 14px;
          color: #c62828;
          margin-top: 16px;
        }

        /* Loading spinner inside button */
        .btn-spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid rgba(26, 26, 26, 0.3);
          border-top-color: #1a1a1a;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Success screen */
        .booking-success {
          padding: 60px 48px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .success-icon-wrap {
          position: relative;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #d4af37;
          margin-bottom: 8px;
        }

        .success-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(212,175,55,0.15), rgba(244,208,63,0.1));
          border: 2px solid rgba(212, 175, 55, 0.35);
          animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes popIn {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .booking-success h3 {
          font-size: 28px;
          font-weight: 700;
          color: #1a1a1a;
        }

        .booking-success > p {
          font-size: 15px;
          color: #666;
          max-width: 340px;
          line-height: 1.6;
        }

        .success-summary {
          width: 100%;
          background: #f9f9f9;
          border-radius: 16px;
          overflow: hidden;
          margin-top: 8px;
        }

        .ss-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 24px;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          font-size: 14px;
        }

        .ss-row:last-child { border-bottom: none; }
        .ss-row span { color: #888; }
        .ss-row strong { color: #1a1a1a; font-weight: 600; }

        .total-row {
          background: linear-gradient(135deg, rgba(212,175,55,0.08), rgba(244,208,63,0.05));
        }

        .total-row span { color: #b8942a; font-weight: 600; }
        .total-row strong { color: #c8941f; font-size: 17px; }

        .submit-btn {
          width: 100%;
          padding: 18px 32px;
          background: linear-gradient(135deg, #d4af37, #f4d03f);
          color: #1a1a1a;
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
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 40px rgba(212, 175, 55, 0.4);
        }

        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        /* Footer */
        footer {
          background: linear-gradient(135deg, #1a1a1a, #2d2d2d);
          color: white;
          padding: 90px 40px 60px;
          margin-bottom: 0;
        }

        .footer-content {
          max-width: 1400px;
          margin: 0 auto;
        }

        .footer-brand {
          text-align: center;
          margin-bottom: 50px;
        }

        .footer-brand h2 {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 12px;
          background: linear-gradient(135deg, #d4af37, #f4d03f);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .footer-brand p {
          color: rgba(255, 255, 255, 0.6);
          font-size: 16px;
        }

        .footer-info {
          display: flex;
          flex-direction: column;
          gap: 20px;
          align-items: center;
          margin-bottom: 40px;
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: 12px;
          color: rgba(255, 255, 255, 0.8);
          font-size: 15px;
        }

        .info-item svg {
          color: #d4af37;
        }

        .footer-links {
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 50px;
        }

        .footer-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 28px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 50px;
          color: white;
          text-decoration: none;
          font-weight: 500;
          font-size: 14px;
          transition: all 0.3s;
        }

        .footer-link:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(212, 175, 55, 0.5);
          transform: translateY(-2px);
        }

        .booking-link {
          background: linear-gradient(135deg, #d4af37, #f4d03f);
          color: #1a1a1a;
          border: none;
        }

        .booking-link:hover {
          box-shadow: 0 8px 30px rgba(212, 175, 55, 0.3);
        }

        .footer-bottom {
          text-align: center;
          padding-top: 40px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .footer-bottom p {
          color: rgba(255, 255, 255, 0.4);
          font-size: 14px;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .hero-title {
            font-size: 56px;
          }

          .section-title {
            font-size: 40px;
          }
        }

        @media (max-width: 768px) {
          .nav-container {
            position: relative;
            padding: 12px 20px;
            gap: 12px;
          }

          .nav-links {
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

          .nav-links.is-open {
            display: flex;
          }

          .nav-links li {
            padding: 10px 0;
          }

          .nav-links a {
            display: block;
            font-size: 15px;
          }

          .mobile-menu-toggle {
            display: flex;
          }

          .logo {
            min-width: 0;
            margin-right: auto;
          }

          .logo-text {
            min-width: 0;
          }

          .brand-name,
          .brand-sub {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .hero-title {
            font-size: 40px;
          }

          .hero-description {
            font-size: 16px;
          }

          .hero-features {
            flex-direction: column;
            gap: 16px;
            align-items: center;
          }

          .rooms-section,
          .amenities-section {
            padding: 80px 24px;
          }

          .section-title {
            font-size: 32px;
          }

          .rooms-grid {
            grid-template-columns: 1fr;
          }

          .amenities-grid {
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .popup-header,
          .popup-form {
            padding: 32px 24px;
          }

          .popup-header h3 {
            font-size: 24px;
          }

          .footer-links {
            flex-direction: column;
            align-items: stretch;
          }
        }

        @media (max-width: 480px) {
          .hv-back-btn {
            width: 40px;
            height: 40px;
            justify-content: center;
            padding: 0;
          }

          .hv-back-btn span {
            display: none;
          }

          .logo-icon {
            width: 40px;
            height: 40px;
            font-size: 16px;
          }

          .brand-name {
            font-size: 14px;
          }

          .brand-sub {
            font-size: 10px;
          }

          .hero-title {
            font-size: 32px;
          }

          .hero-cta {
            padding: 14px 28px;
            font-size: 14px;
          }

          .section-badge {
            font-size: 11px;
          }
        }
      `}</style>
    </div>
  );
}