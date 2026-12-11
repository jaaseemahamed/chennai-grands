import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import LandingPage from './LandingPage.jsx'
import ChennaiGrandResidency from './ChennaiGrandResidency.jsx'
import CityViewResidency from './CityViewResidency.jsx'
import AdminDashboard from './AdminDashboard.jsx'
import { getSession, clearSession, signInWithGoogle, saveSession } from './firebase.js'

const SITE_ORIGIN = 'https://chennaigrandresidency.com'

const VIEW_PATHS = {
  landing: '/',
  hill: '/hill-residency/',
  city: '/city-view-residency/',
  admin: '/admin/',
}

const getViewFromPath = () => {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return Object.entries(VIEW_PATHS).find(([, route]) => route.replace(/\/+$/, '') === path)?.[0] || 'landing'
}

const makeHotelSchema = (name, path, description, image, streetAddress, roomCount) => ({
  '@context': 'https://schema.org',
  '@type': 'Hotel',
  '@id': `${SITE_ORIGIN}${path}#hotel`,
  name,
  description,
  image: `${SITE_ORIGIN}${image}`,
  url: `${SITE_ORIGIN}${path}`,
  telephone: ['+91 93421 06671', '+91 97890 58023'],
  numberOfRooms: roomCount,
  address: {
    '@type': 'PostalAddress',
    streetAddress,
    addressLocality: 'Kodaikanal',
    addressRegion: 'Tamil Nadu',
    addressCountry: 'IN',
  },
})

const SEO_PAGES = {
  landing: {
    title: 'Chennai Grand Residency Group | Kodaikanal Stays',
    description: 'Discover Chennai Grand Residency Group’s mountain-view and city-view stays in Kodaikanal, Tamil Nadu.',
    path: '/',
    image: '/city-background.png',
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_ORIGIN}/#organization`,
          name: 'Chennai Grand Residency Group',
          url: `${SITE_ORIGIN}/`,
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_ORIGIN}/#website`,
          name: 'Chennai Grand Residency Group',
          url: `${SITE_ORIGIN}/`,
          publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        },
      ],
    },
  },
  hill: {
    title: 'Chennai Grand Residency | Hill & Mountain View Stay in Kodaikanal',
    description: 'Explore Chennai Grand Residency, a 10-room mountain-view stay near Manorama Building in Naidupuram, Kodaikanal.',
    path: VIEW_PATHS.hill,
    image: '/city-background.png',
    structuredData: makeHotelSchema(
      'Chennai Grand Residency',
      VIEW_PATHS.hill,
      'A 10-room mountain-view stay near Manorama Building in Naidupuram, Kodaikanal.',
      '/city-background.png',
      'Near Manorama Building, Pachamarathu Odai, Naidupuram',
      10,
    ),
  },
  city: {
    title: "Roshan's Chennai Grand Residency | City View Stay in Kodaikanal",
    description: "Explore Roshan's Chennai Grand Residency, a 15-room city-view stay on Vilpatti Road in Naidupuram, Kodaikanal.",
    path: VIEW_PATHS.city,
    image: '/naidupuram-view.png',
    structuredData: makeHotelSchema(
      "Roshan's Chennai Grand Residency",
      VIEW_PATHS.city,
      "A 15-room city-view stay on Vilpatti Road in Naidupuram, Kodaikanal.",
      '/naidupuram-view.png',
      'No 02, Vilpatti Road, Naidupuram',
      15,
    ),
  },
  admin: {
    title: 'Admin Dashboard | Chennai Grand Residency',
    description: 'Chennai Grand Residency administration dashboard.',
    path: VIEW_PATHS.admin,
    image: '/city-background.png',
    noIndex: true,
  },
}

const updateMetaContent = (selector, content) => {
  const element = document.querySelector(selector)
  if (element) element.setAttribute('content', content)
}

function App() {
  const [user, setUser] = useState(null);           // logged-in user
  const [currentView, setCurrentView] = useState(getViewFromPath); // 'landing' | 'hill' | 'city' | 'admin'
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const handlePopState = () => setCurrentView(getViewFromPath())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const page = SEO_PAGES[currentView] || SEO_PAGES.landing
    const canonicalUrl = `${SITE_ORIGIN}${page.path}`
    document.title = page.title
    updateMetaContent('meta[name="description"]', page.description)
    updateMetaContent('meta[name="robots"]', page.noIndex ? 'noindex,nofollow' : 'index,follow')
    updateMetaContent('meta[property="og:title"]', page.title)
    updateMetaContent('meta[property="og:description"]', page.description)
    updateMetaContent('meta[property="og:url"]', canonicalUrl)
    updateMetaContent('meta[property="og:image"]', `${SITE_ORIGIN}${page.image}`)
    updateMetaContent('meta[name="twitter:title"]', page.title)
    updateMetaContent('meta[name="twitter:description"]', page.description)
    updateMetaContent('meta[name="twitter:url"]', canonicalUrl)
    updateMetaContent('meta[name="twitter:image"]', `${SITE_ORIGIN}${page.image}`)

    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', canonicalUrl)

    let structuredData = document.getElementById('seo-structured-data')
    if (page.structuredData) {
      if (!structuredData) {
        structuredData = document.createElement('script')
        structuredData.id = 'seo-structured-data'
        structuredData.type = 'application/ld+json'
        document.head.appendChild(structuredData)
      }
      structuredData.textContent = JSON.stringify(page.structuredData)
    } else if (structuredData) {
      structuredData.remove()
    }
  }, [currentView])

  // Restore session on page load
  useEffect(() => {
    const session = getSession();
    if (session) setUser(session);
    setAuthChecked(true);
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    navigateTo('landing');
  };

  const navigateTo = (view) => {
    const nextView = VIEW_PATHS[view] ? view : 'landing'
    const nextPath = VIEW_PATHS[nextView]
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ view: nextView }, '', nextPath)
    }
    setCurrentView(nextView)
    window.scrollTo(0, 0);
  };

  const handleSelectResort = (resort) => navigateTo(resort)

  const handleBack = () => {
    navigateTo('landing')
  };

  const handleLoginRequest = async () => {
    try {
      const user = await signInWithGoogle();
      saveSession(user);
      handleLoginSuccess(user);
    } catch (err) {
      console.error("Google Sign-In Error:", err);
      if (err.code !== 'auth/popup-closed-by-user') {
        alert("Failed to sign in with Google. Please try again.");
      }
    }
  };

  // Don't render until we've checked localStorage
  if (!authChecked) return null;

  // Determine which page to show based on currentView
  // All pages are now technically public for SEO, but booking features will require login

  if (currentView === 'admin') {
    return <AdminDashboard onBack={handleBack} />;
  }

  if (currentView === 'hill') {
    return <ChennaiGrandResidency onBack={handleBack} user={user} onLogout={handleLogout} onLogin={handleLoginRequest} />;
  }

  if (currentView === 'city') {
    return <CityViewResidency onBack={handleBack} user={user} onLogout={handleLogout} onLogin={handleLoginRequest} />;
  }

  return <LandingPage onSelectResort={handleSelectResort} onLogin={handleLoginRequest} user={user} onLogout={handleLogout} />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
