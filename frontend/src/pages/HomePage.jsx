import React, { useState, useMemo } from 'react';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import FeaturedToolCard from '../components/FeaturedToolCard';
import ToolListSection from '../components/ToolListSection';
import TrendingCategoryCard from '../components/TrendingCategoryCard';
import BonusCard from '../components/BonusCard';
import PlatformLogos from '../components/PlatformLogos';
import Footer from '../components/Footer';
import {
  featuredTools,
  latestAITools,
  aixploriaSelection,
  superTools,
  aiChatAssistant,
  trendingCategories,
  bonusItems,
} from '../data/mockData';

const HomePage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [activePricing, setActivePricing] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Filter featured tools based on search, category, pricing, and verified
  const filteredFeaturedTools = useMemo(() => {
    return featuredTools.filter((tool) => {
      const matchesSearch = tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPricing = !activePricing || tool.pricing === activePricing;
      const matchesVerified = !verifiedOnly || tool.verified;
      return matchesSearch && matchesPricing && matchesVerified;
    });
  }, [searchTerm, activePricing, verifiedOnly]);

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const handlePricingFilter = (pricing) => {
    setActivePricing(activePricing === pricing ? '' : pricing);
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
        <Header darkMode={darkMode} setDarkMode={setDarkMode} />
        
        <main>
          {/* Hero Section */}
          <HeroSection
            onSearch={handleSearch}
            onCategoryChange={handleCategoryChange}
            onPricingFilter={handlePricingFilter}
            activePricing={activePricing}
            verifiedOnly={verifiedOnly}
            setVerifiedOnly={setVerifiedOnly}
          />

          {/* Featured Tools Grid */}
          <section className="py-8 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredFeaturedTools.map((tool) => (
                  <FeaturedToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </div>
          </section>

          {/* Tool Lists Section */}
          <section className="py-8 px-4 bg-gray-50 dark:bg-gray-800/30">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <ToolListSection
                  title="Latest AI"
                  tools={latestAITools}
                  totalCount={2810}
                  viewAllLink="#latest"
                />
                <ToolListSection
                  title="AIxploria Selection"
                  tools={aixploriaSelection}
                  totalCount={150}
                  viewAllLink="#selection"
                />
                <ToolListSection
                  title="SuperTools"
                  tools={superTools}
                  totalCount={83}
                  viewAllLink="#supertools"
                />
                <ToolListSection
                  title="AI Chat & Assistant"
                  tools={aiChatAssistant}
                  totalCount={44}
                  viewAllLink="#chat"
                />
              </div>

              {/* See Full List Button */}
              <div className="text-center mt-8">
                <a
                  href="#full-list"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  See the full list of AI
                </a>
              </div>
            </div>
          </section>

          {/* Platform Logos */}
          <PlatformLogos />

          {/* Bonus Section */}
          <section className="py-12 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {bonusItems.map((item) => (
                  <BonusCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          </section>

          {/* Trending Categories */}
          <section className="py-12 px-4 bg-gray-50 dark:bg-gray-800/30">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {trendingCategories.map((category) => (
                  <TrendingCategoryCard key={category.id} category={category} />
                ))}
              </div>
            </div>
          </section>

          {/* About Section */}
          <section className="py-16 px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  The World's Best AI Tools Directory
                </h2>
              </div>
              
              <div className="prose dark:prose-invert max-w-none">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-4xl mb-4">📚</div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      Comprehensive AI Database
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Aixploria is a website dedicated to artificial intelligence that allows you to discover the best AI tools available online. Our site features a selection of listings arranged in categories that make it easy for you to find AIs that meet your criteria.
                    </p>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-4xl mb-4">🎯</div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      Your Guide to AI Discovery
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Whether you're looking for a machine translation tool, an image generator, or any other AI app, Aixploria offers a variety of high-quality choices. With our intuitive search engine, you can easily find the right AI for your needs.
                    </p>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-4xl mb-4">🏆</div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      Top 10 Best AI Rankings
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      A special section called "top 10 AI" updates in real time and allows you to see the top 10 AI in each category at a glance. It's very useful because it's sometimes hard to find your way around with so many new AI tools coming out every day.
                    </p>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-4xl mb-4">🤝</div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      Community Contributions
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Aixploria encourages community participation. We believe that AI discovery is a collaborative process. Whether you're a novice, a seasoned developer, or just a fan of AI, you can contribute by sharing your AI findings.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default HomePage;
