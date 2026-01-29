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
          <div className="flex gap-12 animate-scroll">
            {duplicatedLogos.map((platform, index) => (
              <div
                key={`${platform.id}-${index}`}
                className="flex-shrink-0 grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all duration-300"
              >
                <img
                  src={platform.logo}
                  alt={platform.name}
                  className="h-8 w-auto object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlatformLogos;
