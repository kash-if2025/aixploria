import React from 'react';
import { platformLogos } from '../data/mockData';

const PlatformLogos = () => {
  // Duplicate logos for seamless infinite scroll
  const duplicatedLogos = [...platformLogos, ...platformLogos];

  return (
    <section className="py-8 bg-gray-50 dark:bg-gray-800/50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <p className="text-center text-gray-600 dark:text-gray-400 font-medium mb-6">
          Popular platforms:
        </p>
        
        {/* Infinite scroll container */}
        <div className="relative overflow-hidden">
          <div className="flex gap-16 animate-scroll items-center justify-center">
            {duplicatedLogos.map((platform, index) => (
              <div
                key={`${platform.id}-${index}`}
                className="flex-shrink-0 opacity-60 hover:opacity-100 transition-all duration-300"
              >
                <span className="text-xl font-bold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 whitespace-nowrap">
                  {platform.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlatformLogos;
