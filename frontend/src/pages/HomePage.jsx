import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import FeaturedToolCard from '../components/FeaturedToolCard';
import ToolListSection from '../components/ToolListSection';
import TrendingCategoryCard from '../components/TrendingCategoryCard';
import BonusCard from '../components/BonusCard';
import PlatformLogos from '../components/PlatformLogos';
import Footer from '../components/Footer';
import AuthModal from '../components/AuthModal';
import FullListSection from '../components/FullListSection';
import { toolsApi, categoriesApi, statsApi } from '../services/api';
import { bonusItems, trendingCategories } from '../data/mockData';

const HomePage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [activePricing, setActivePricing] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [showFullList, setShowFullList] = useState(false);
  const [user, setUser] = useState(null);

  // Data states
  const [featuredTools, setFeaturedTools] = useState([]);
  const [latestTools, setLatestTools] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({ totalTools: 0 });
  const [loading, setLoading] = useState(true);
  
  // Tool lists by category
  const [superTools, setSuperTools] = useState([]);
  const [chatAssistantTools, setChatAssistantTools] = useState([]);
  const [productivityTools, setProductivityTools] = useState([]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [
          featuredData,
          latestData,
          categoriesData,
          statsData,
          superToolsData,
          chatData,
          productivityData
        ] = await Promise.all([
          toolsApi.getFeatured(8),
          toolsApi.getLatest(10),
          categoriesApi.getAll(),
          statsApi.getStats(),
          toolsApi.getByCategory('SuperTools', 10),
          toolsApi.getByCategory('AI Chat & Assistant', 10),
          toolsApi.getByCategory('Productivity', 10)
        ]);

        setFeaturedTools(featuredData);
        setLatestTools(latestData);
        setCategories(categoriesData);
        setStats(statsData);
        setSuperTools(superToolsData.tools || []);
        setChatAssistantTools(chatData.tools || []);
        setProductivityTools(productivityData.tools || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Check for existing auth token
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token and get user info
      import('../services/api').then(({ authApi }) => {
        authApi.getMe().then(setUser).catch(() => {
          localStorage.removeItem('token');
        });
      });
    }
  }, []);

  // Filter featured tools based on search, pricing, and verified
  const filteredFeaturedTools = useMemo(() => {
    return featuredTools.filter((tool) => {
      const matchesSearch = !searchTerm || 
        tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPricing = !activePricing || tool.pricing === activePricing;
      const matchesVerified = !verifiedOnly || tool.verified;
      return matchesSearch && matchesPricing && matchesVerified;
    });
  }, [featuredTools, searchTerm, activePricing, verifiedOnly]);

  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  const handleCategoryChange = useCallback((category) => {
    setSelectedCategory(category);
  }, []);

  const handlePricingFilter = useCallback((pricing) => {
    setActivePricing(activePricing === pricing ? '' : pricing);
  }, [activePricing]);

  const handleAuthSuccess = useCallback((userData) => {
    setUser(userData);
    setAuthModalOpen(false);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  // Format tool list data for ToolListSection
  const formatToolList = (tools) => {
    return tools.map(tool => ({
      id: tool.id,
      name: tool.name,
      pricing: tool.pricing,
      verified: tool.verified,
      goldVerified: tool.goldVerified,
      url: tool.url
    }));
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
        <Header 
          darkMode={darkMode} 
          setDarkMode={setDarkMode}
          user={user}
          onLoginClick={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
        />
        
        <main>
          {/* Hero Section */}
          <HeroSection
            onSearch={handleSearch}
            onCategoryChange={handleCategoryChange}
            onPricingFilter={handlePricingFilter}
            activePricing={activePricing}
            verifiedOnly={verifiedOnly}
            setVerifiedOnly={setVerifiedOnly}
            categories={categories}
            stats={stats}
          />

          {/* Featured Tools Grid */}
          <section className="py-8 px-4">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="bg-gray-100 dark:bg-gray-800 rounded-xl h-64 animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredFeaturedTools.map((tool) => (
                    <FeaturedToolCard 
                      key={tool.id} 
                      tool={tool}
                      user={user}
                      onLoginRequired={() => setAuthModalOpen(true)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Tool Lists Section */}
          <section className="py-8 px-4 bg-gray-50 dark:bg-gray-800/30">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <ToolListSection
                  title="Latest AI"
                  tools={formatToolList(latestTools)}
                  totalCount={stats.totalTools}
                  viewAllLink="#latest"
                />
                <ToolListSection
                  title="SuperTools"
                  tools={formatToolList(superTools)}
                  totalCount={83}
                  viewAllLink="#supertools"
                />
                <ToolListSection
                  title="AI Chat & Assistant"
                  tools={formatToolList(chatAssistantTools)}
                  totalCount={44}
                  viewAllLink="#chat"
                />
                <ToolListSection
                  title="Productivity"
                  tools={formatToolList(productivityTools)}
                  totalCount={281}
                  viewAllLink="#productivity"
                />
              </div>

              {/* See Full List Button */}
              <div className="text-center mt-8">
                <button
                  onClick={() => setShowFullList(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  See the full list of AI
                </button>
              </div>
            </div>
          </section>

          {/* Full List Section */}
          <FullListSection 
            isOpen={showFullList} 
            onClose={() => setShowFullList(false)} 
          />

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
                      Discover the best AI tools available online. Our site features a curated selection arranged in categories that make it easy for you to find AIs that meet your criteria.
                    </p>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-4xl mb-4">🎯</div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      Your Guide to AI Discovery
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Whether you're looking for a machine translation tool, an image generator, or any other AI app, we offer a variety of high-quality choices with our intuitive search.
                    </p>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-4xl mb-4">🏆</div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      Top 10 Best AI Rankings
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Our rankings update in real time, allowing you to see the top 10 AI in each category at a glance. Stay ahead with the latest and most popular tools.
                    </p>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-4xl mb-4">🤝</div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      Community Contributions
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      We encourage community participation. Whether you're a novice, a developer, or just a fan of AI, you can contribute by sharing your discoveries.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <Footer />

        {/* Auth Modal */}
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    </div>
  );
};

export default HomePage;
