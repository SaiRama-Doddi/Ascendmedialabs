import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Edutech = lazy(() => import('./pages/Edutech'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const Contact = lazy(() => import('./pages/Contact'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const HrmApp = lazy(() => import('./hrm/HrmApp'));
const EmployeePortal = lazy(() => import('./hrm/portal/Portal'));
const VerifyCard = lazy(() => import('./hrm/Verify'));
import { motion, AnimatePresence } from 'motion/react';
import FloatingActions from './components/FloatingActions';
import RouteSeo from './components/RouteSeo';
import { IS_EDUTECH_HOST } from './constants';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageWrapper = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

function AppRoutes() {
  const location = useLocation();
  const isAdminRoute = /^\/(admin|employee|verify)(\/|$)/.test(location.pathname); // no website header or footer

  return (
    <>
      <ScrollToTop />
      <RouteSeo />
      <div className={`min-h-screen flex flex-col ${isAdminRoute ? "" : "site-justify"}`}>
        {!isAdminRoute && <Navbar />}
        <main className="grow">
          <Suspense fallback={<div className="min-h-[60vh]" />}>
          <AnimatePresence mode="wait">
            <Routes location={location}>
              <Route path="/" element={<PageWrapper>{IS_EDUTECH_HOST ? <Edutech /> : <Home />}</PageWrapper>} />
              <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
              <Route path="/services" element={<PageWrapper><Services /></PageWrapper>} />
              <Route path="/services/:slug" element={<PageWrapper><ServiceDetail /></PageWrapper>} />
              <Route path="/edutech" element={<PageWrapper><Edutech /></PageWrapper>} />
              <Route path="/edutech/:id" element={<PageWrapper><CourseDetail /></PageWrapper>} />
              <Route path="/portfolio" element={<PageWrapper><Portfolio /></PageWrapper>} />
              <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
              <Route path="/admin/login" element={<PageWrapper><AdminLogin /></PageWrapper>} />
              <Route path="/admin" element={<PageWrapper><AdminDashboard /></PageWrapper>} />
              <Route path="/admin/hrm/:tab?/:item?" element={<HrmApp />} />
              <Route path="/employee/manage/:tab?/:item?" element={<HrmApp />} />
              <Route path="/employee/:page?" element={<EmployeePortal />} />
              <Route path="/verify/:token" element={<VerifyCard />} />
            </Routes>
          </AnimatePresence>
          </Suspense>
        </main>

        {!isAdminRoute && <FloatingActions />}

        {!isAdminRoute && <Footer />}
      </div>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}
