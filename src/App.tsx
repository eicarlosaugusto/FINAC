import React, { useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Portfolio } from './components/Portfolio';
import { Testimonials } from './components/Testimonials';
import { Faq } from './components/Faq';
import { AppInformation } from './components/AppInformation';
import { Footer } from './components/Footer';
import { companyInfo, servicesData, projectsData, testimonialsData, faqData } from './data/content';
import { ThemeColor } from './types';

export default function App() {
  const themeColor: ThemeColor = 'emerald';

  // Always enforce dark mode on root html
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const scrollToPortfolio = () => {
    const portfolioSection = document.getElementById('portfolio');
    if (portfolioSection) {
      portfolioSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500 selection:text-slate-950 transition-colors duration-300">
      
      {/* Top Navbar */}
      <Navbar
        themeColor={themeColor}
        companyName={companyInfo.name}
      />

      {/* Main Content */}
      <main id="main-content">
        <Hero
          themeColor={themeColor}
          tagline={companyInfo.tagline}
          description={companyInfo.description}
          stats={companyInfo.stats}
          onViewProjects={scrollToPortfolio}
        />

        {/* Services / Features Section */}
        <Services
          services={servicesData}
          themeColor={themeColor}
          onSelectServiceForContact={() => {}}
        />

        {/* Portfolio Section */}
        <Portfolio
          projects={projectsData}
          themeColor={themeColor}
          onSelectProject={() => {}}
        />

        {/* Testimonials Section */}
        <Testimonials
          testimonials={testimonialsData}
          themeColor={themeColor}
        />

        {/* FAQ Section */}
        <Faq
          faqItems={faqData}
          themeColor={themeColor}
        />

        {/* Application Features & Benefits Section */}
        <AppInformation
          themeColor={themeColor}
        />
      </main>

      {/* Footer */}
      <Footer
        themeColor={themeColor}
        companyName={companyInfo.name}
      />

    </div>
  );
}
