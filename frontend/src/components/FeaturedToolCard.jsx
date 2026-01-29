import React, { useState } from 'react';
import { ExternalLink, Share2, Copy, Check, Heart } from 'lucide-react';
import { Button } from './ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import { toolsApi, favoritesApi } from '../services/api';

const FeaturedToolCard = ({ tool, user, onLoginRequired }) => {
  const [copied, setCopied] = useState(false);
  const [upvoted, setUpvoted] = useState(false);
  const [currentUpvotes, setCurrentUpvotes] = useState(tool.upvotes);
  const [isFavorite, setIsFavorite] = useState(false);

  const handleUpvote = async () => {
    try {
      const result = await toolsApi.upvote(tool.id);
      setCurrentUpvotes(result.upvotes);
      setUpvoted(true);
    } catch (error) {
      console.error('Error upvoting:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      onLoginRequired?.();
      return;
    }
    
    try {
      const result = await favoritesApi.toggle(tool.id);
      setIsFavorite(result.action === 'added');
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href + '/tool/' + tool.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group">
      {/* Card Header */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          {/* Upvote Button */}
          <button
            onClick={handleUpvote}
            disabled={upvoted}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-colors ${
              upvoted
                ? 'bg-blue-100 text-blue-600'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-blue-50'
            }`}
          >
            <svg
              className={`w-4 h-4 transition-transform ${upvoted ? 'transform -translate-y-0.5' : ''}`}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 4l-8 8h5v8h6v-8h5z" />
            </svg>
            <span className="text-sm font-semibold">{currentUpvotes}</span>
          </button>

          {/* Featured Badge */}
          {tool.featured && (
            <div className="flex items-center gap-1 text-amber-500">
              <span className="text-yellow-500">★</span>
              <span className="text-xs font-semibold text-amber-600">Featured</span>
            </div>
          )}
        </div>

        {/* Tool Info */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 flex items-center justify-center text-xl overflow-hidden">
            {tool.icon ? (
              <img
                src={tool.icon}
                alt={tool.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = tool.iconFallback || tool.name.charAt(0);
                }}
              />
            ) : (
              <span>{tool.iconFallback || tool.name.charAt(0)}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg">
              {tool.name}
            </h3>
            {tool.verified && (
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                tool.goldVerified ? 'bg-amber-400' : 'bg-blue-500'
              }`}>
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4 line-clamp-3">
          « {tool.description} »
        </p>
      </div>

      {/* Card Footer */}
      <div className="px-4 pb-4 flex items-center justify-between">
        {/* Share Button */}
        <Popover>
          <PopoverTrigger asChild>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <Share2 className="w-4 h-4 text-gray-500" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2 bg-white dark:bg-gray-800" align="start">
            <div className="flex flex-col gap-1">
              <a href="#" className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                Twitter
              </a>
              <a href="#" className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm">
                <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </a>
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm w-full"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </PopoverContent>
        </Popover>

        {/* Favorite & Visit */}
        <div className="flex items-center gap-2">
          <button 
            onClick={handleToggleFavorite}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Heart 
              className={`w-5 h-5 transition-colors ${
                isFavorite 
                  ? 'fill-red-500 text-red-500' 
                  : 'text-gray-400 hover:text-red-500'
              }`} 
            />
          </button>
          
          <Button
            asChild
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2"
          >
            <a href={tool.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-4 h-4" />
              Visit
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FeaturedToolCard;
