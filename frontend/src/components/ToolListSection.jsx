import React from 'react';
import { Check, ExternalLink, ArrowRight } from 'lucide-react';

const getPricingBadge = (pricing) => {
  switch (pricing) {
    case 'free':
      return { text: 'Free', bgColor: 'bg-green-500' };
    case 'freemium':
      return { text: 'Freemium', bgColor: 'bg-blue-500' };
    case 'paid':
      return { text: 'Paid', bgColor: 'bg-orange-500' };
    case 'free-trial':
      return { text: 'Free Trial', bgColor: 'bg-purple-500' };
    default:
      return { text: 'Free', bgColor: 'bg-gray-500' };
  }
};

const ToolListItem = ({ tool, index }) => {
  const badge = getPricingBadge(tool.pricing);
  
  return (
    <li className="flex items-center justify-between py-2 px-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors group">
      <div className="flex items-center gap-3">
        <span className="text-gray-400 text-sm font-medium w-6">
          {String(index + 1).padStart(2, '0')}.
        </span>
        {tool.goldVerified && (
          <span className="text-yellow-500">★</span>
        )}
        {tool.verified && !tool.goldVerified && (
          <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
            <Check className="w-2.5 h-2.5 text-white" />
          </div>
        )}
        <a
          href={tool.url}
          className="text-gray-800 dark:text-gray-200 font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          {tool.name}
        </a>
      </div>
      <a
        href={tool.url}
        className="opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <div className={`${badge.bgColor} text-white text-xs px-2 py-1 rounded flex items-center gap-1`}>
          <ExternalLink className="w-3 h-3" />
          <span>{badge.text}</span>
        </div>
      </a>
    </li>
  );
};

const ToolListSection = ({ title, tools, totalCount, viewAllLink }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
        <a
          href={viewAllLink || '#'}
          className="text-lg font-bold text-blue-600 hover:text-blue-700 transition-colors"
        >
          {title}
        </a>
      </div>
      
      {/* Tool List */}
      <div className="p-2">
        <ol className="space-y-1">
          {tools.slice(0, 10).map((tool, index) => (
            <ToolListItem key={tool.id} tool={tool} index={index} />
          ))}
        </ol>
      </div>
      
      {/* Footer */}
      {totalCount && (
        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
          <a
            href={viewAllLink || '#'}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            <span>See all category ({totalCount})</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  );
};

export default ToolListSection;
