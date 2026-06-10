import { Outlet, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Menu, X, Github } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import logoImage from '../assets/logo.png';

export function MarketingLayout() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const currentUser = useUserStore((state) => state.currentUser);
  const isAuthenticated = !!currentUser;

  useEffect(() => {
    const handleScroll = () => {
      // Navbar scroll background change
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      // Scroll spy active section selection
      const sections = ['features', 'timeline', 'architecture', 'pricing'];
      let currentActive = '';
      
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          // Active if section top is near the top half of the screen
          if (rect.top <= 120 && rect.bottom >= 120) {
            currentActive = section;
            break;
          }
        }
      }
      
      if (window.scrollY < 100) {
        currentActive = '';
      }
      
      setActiveSection(currentActive);
    };

    window.addEventListener('scroll', handleScroll);
    // Initial call to set active section
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    
    if (window.location.pathname !== '/') {
      window.location.href = `/#${sectionId}`;
      return;
    }
    
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', `#${sectionId}`);
    }
  };

  return (
    <div className="min-h-screen bg-fs-canvas flex flex-col text-fs-text-1 font-sans selection:bg-fs-iris-400/30 selection:text-fs-iris-600">
      {/* Sticky Navigation Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 border-b ${
          isScrolled
            ? 'bg-fs-canvas/80 backdrop-blur-md border-fs-border py-3'
            : 'bg-transparent border-transparent py-5'
        }`}
      >
        <div className="container mx-auto flex h-10 items-center px-6 max-w-7xl justify-between">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center space-x-2 font-bold text-lg tracking-tight hover:opacity-95 transition-opacity"
          >
            <img src={logoImage} alt="FlowState Logo" className="w-7 h-7 object-contain" />
            <span className="bg-gradient-to-r from-fs-text-1 to-fs-text-3 bg-clip-text text-transparent">FlowState</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <a
              href="#features"
              onClick={(e) => handleNavClick(e, 'features')}
              className={`transition-colors hover:text-fs-text-1 ${
                activeSection === 'features' ? 'text-fs-iris-400' : 'text-fs-text-2'
              }`}
            >
              Features
            </a>
            <a
              href="#timeline"
              onClick={(e) => handleNavClick(e, 'timeline')}
              className={`transition-colors hover:text-fs-text-1 ${
                activeSection === 'timeline' ? 'text-fs-iris-400' : 'text-fs-text-2'
              }`}
            >
              Timeline
            </a>
            <a
              href="#architecture"
              onClick={(e) => handleNavClick(e, 'architecture')}
              className={`transition-colors hover:text-fs-text-1 ${
                activeSection === 'architecture' ? 'text-fs-iris-400' : 'text-fs-text-2'
              }`}
            >
              Architecture
            </a>
            <a
              href="#pricing"
              onClick={(e) => handleNavClick(e, 'pricing')}
              className={`transition-colors hover:text-fs-text-1 ${
                activeSection === 'pricing' ? 'text-fs-iris-400' : 'text-fs-text-2'
              }`}
            >
              Pricing
            </a>
            <a
              href="https://github.com/prathameshmore07/flowstate"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 transition-colors text-fs-text-2 hover:text-fs-text-1"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
          </nav>

          {/* Action Button */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/app/board"
                className="bg-fs-iris-400 text-white font-semibold text-sm px-4 py-2 rounded-md hover:bg-fs-iris-600 active:scale-95 transition-all shadow-md"
              >
                Open App
              </Link>
            ) : (
              <>
                <Link
                  to="/auth/signin"
                  className="text-fs-text-2 hover:text-fs-text-1 text-sm font-semibold transition-colors mr-1"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth/signup"
                  className="bg-fs-iris-400 text-white font-semibold text-sm px-4 py-2 rounded-md hover:bg-fs-iris-600 active:scale-95 transition-all shadow-md"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 text-fs-text-2 hover:text-fs-text-1 transition-colors focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-x-0 top-[60px] z-40 w-full bg-fs-canvas border-t border-fs-border md:hidden flex flex-col p-6 space-y-6"
          >
            <nav className="flex flex-col space-y-4 text-base font-medium">
              <a
                href="#features"
                onClick={(e) => handleNavClick(e, 'features')}
                className={`pb-2 border-b border-fs-border transition-colors ${
                  activeSection === 'features' ? 'text-fs-iris-400' : 'text-fs-text-2'
                }`}
              >
                Features
              </a>
              <a
                href="#timeline"
                onClick={(e) => handleNavClick(e, 'timeline')}
                className={`pb-2 border-b border-fs-border transition-colors ${
                  activeSection === 'timeline' ? 'text-fs-iris-400' : 'text-fs-text-2'
                }`}
              >
                Timeline
              </a>
              <a
                href="#architecture"
                onClick={(e) => handleNavClick(e, 'architecture')}
                className={`pb-2 border-b border-fs-border transition-colors ${
                  activeSection === 'architecture' ? 'text-fs-iris-400' : 'text-fs-text-2'
                }`}
              >
                Architecture
              </a>
              <a
                href="#pricing"
                onClick={(e) => handleNavClick(e, 'pricing')}
                className={`pb-2 border-b border-fs-border transition-colors ${
                  activeSection === 'pricing' ? 'text-fs-iris-400' : 'text-fs-text-2'
                }`}
              >
                Pricing
              </a>
              <a
                href="https://github.com/prathameshmore07/flowstate"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 pb-2 border-b border-fs-border text-fs-text-2 hover:text-fs-text-1 transition-colors"
              >
                <Github className="w-5 h-5" />
                GitHub
              </a>
            </nav>

            {isAuthenticated ? (
              <Link
                to="/app/board"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center bg-fs-iris-400 text-white font-semibold py-3 rounded-md hover:bg-fs-iris-600 active:scale-95 transition-all shadow-md"
              >
                Open App
              </Link>
            ) : (
              <div className="flex flex-col gap-3 pt-2">
                <Link
                  to="/auth/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center border border-fs-border hover:bg-fs-elevated text-fs-text-1 font-semibold py-2.5 rounded-md transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center bg-fs-iris-400 text-white font-semibold py-2.5 rounded-md hover:bg-fs-iris-600 transition-all shadow-md"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Outlet */}
      <main className="flex-1 flex flex-col pt-[72px]">
        <Outlet />
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-fs-border bg-fs-canvas py-12">
        <div className="container mx-auto px-6 max-w-7xl flex flex-col md:flex-row justify-between gap-8 items-center md:items-start text-center md:text-left">
          <div className="max-w-md">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center justify-center md:justify-start space-x-2 font-bold text-lg tracking-tight mb-3"
            >
              <img src={logoImage} alt="FlowState Logo" className="w-6 h-6 object-contain" />
              <span className="text-fs-text-1">FlowState</span>
            </Link>
            <p className="text-sm text-fs-text-2">
              A Kanban board with a command-driven time-travel history engine. Built to demonstrate advanced frontend state management.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-8 text-sm font-medium text-fs-text-2">
            <a
              href="https://github.com/prathameshmore07/flowstate"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fs-text-1 transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/prathameshmore-07csegrad/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fs-text-1 transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
