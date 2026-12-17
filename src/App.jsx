import { useEffect } from 'react';
import { useTheme } from './hooks/useTheme';
import { useRoute } from './hooks/useRoute';
import { useTrackVisit } from './hooks/useTrackVisit';
import { useContent } from './content/contentContext';
import profilePhoto from './assets/profile.jpg';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';
import Section from './components/Section';
import ActivityDashboard from './components/ActivityDashboard';
import AboutPage from './components/AboutPage';
import WorkPage from './components/WorkPage';
import GalleryPage from './components/GalleryPage';
import ContactPage from './components/ContactPage';
import AdminPage from './components/AdminPage';
import Footer from './components/Footer';
import BootSequence from './components/BootSequence';
import HomeActions from './components/HomeActions';
import NowPanel from './components/NowPanel';
import SiteCursor from './components/SiteCursor';
import Scrollbar from './components/Scrollbar';
import './App.css';

const NAV = [
  { id: 'about', label: 'about', index: '01', href: '#/about' },
  { id: 'work', label: 'work', index: '02', href: '#/work' },
  { id: 'contact', label: 'contact', index: '03', href: '#/contact' },
  { id: 'gallery', label: 'off-screen', index: '04', href: '#/gallery', sub: true }
];

function HomePage() {
  const { personal, education, experience } = useContent();
  const latestRole = experience[0];
  const previousRole = experience[1];

  return (
    <Section id="home" title="home" path="~/home">
      <div className="about-layout">
        <div className="prose">
          <p>
            I am a computer science student at <strong>{education.institution}</strong> and a
            full-stack developer. I build React and Next.js interfaces, Django APIs, and the
            systems behind them.
          </p>
          {latestRole ? (
            <p>
              Most recently, I worked as <strong>{latestRole.role}</strong> at{' '}
              <strong>{latestRole.company}</strong>. {latestRole.description}
              {previousRole ? (
                <>
                  {' '}
                  Before that, I worked at <strong>{previousRole.company}</strong>.
                </>
              ) : null}
            </p>
          ) : null}

          <HomeActions email={personal.email} />
        </div>

        <figure className="about-photo">
          <img
            src={profilePhoto}
            width="260"
            height="320"
            alt={`Portrait of ${personal.name}`}
          />
        </figure>
      </div>

      <NowPanel />

      <ActivityDashboard github={personal.github} leetcode={personal.leetcode} />
    </Section>
  );
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const route = useRoute();
  const { personal } = useContent();
  useTrackVisit(route);

  const isAdmin = route === 'admin';
  const page =
    route === 'about' || route === 'work' || route === 'gallery' || route === 'contact'
      ? route
      : 'home';
  const activeSection = route === 'home' || isAdmin ? undefined : route;

  // Every route is a full page now, so each one starts at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route]);

  if (isAdmin) {
    return <AdminPage />;
  }

  return (
    <div className="app">
      <BootSequence />
      <SiteCursor />
      <Scrollbar />

      <a className="skip-link" href="#main">
        skip to content
      </a>

      <Topbar
        theme={theme}
        onToggleTheme={toggleTheme}
        sections={NAV}
        activeSection={activeSection}
      />
      <Sidebar personal={personal} sections={NAV} activeSection={activeSection} />

      <main className="main" id="main" tabIndex={-1}>
        {page === 'home' && (
          <div className="content">
            <HomePage />
          </div>
        )}

        {page === 'about' && (
          <div className="content">
            <AboutPage />
          </div>
        )}

        {page === 'work' && (
          <div className="content">
            <WorkPage />
          </div>
        )}

        {page === 'gallery' && (
          <div className="content">
            <GalleryPage />
          </div>
        )}

        {page === 'contact' && (
          <div className="content">
            <ContactPage />
          </div>
        )}

        <Footer />
      </main>
    </div>
  );
}
