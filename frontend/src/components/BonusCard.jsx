import React from 'react';
import { Building, Newspaper, Bot, Youtube, Trophy, Video, BookOpen, Sparkles, Smile, MessageCircle, Briefcase, Calendar } from 'lucide-react';

const iconMap = {
  'building': Building,
  'newspaper': Newspaper,
  'bot': Bot,
  'youtube': Youtube,
  'trophy': Trophy,
  'video': Video,
  'book-open': BookOpen,
  'sparkles': Sparkles,
  'smile': Smile,
  'message-circle': MessageCircle,
  'briefcase': Briefcase,
  'calendar': Calendar,
};

const BonusCard = ({ item }) => {
  const IconComponent = iconMap[item.icon] || Sparkles;
  
  return (
    <a
      href="#"
      className="group flex items-start gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all duration-300"
    >
      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-xl flex items-center justify-center group-hover:from-blue-50 group-hover:to-blue-100 dark:group-hover:from-blue-900/50 dark:group-hover:to-blue-800/50 transition-colors">
        <IconComponent className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1">
          {item.name}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
          {item.description}
        </p>
      </div>
    </a>
  );
};

export default BonusCard;
