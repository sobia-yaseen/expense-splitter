import React from 'react';

interface AdBannerProps {
  title: string;
  description: string;
  cta: string;
  className?: string;
}

const AdBanner: React.FC<AdBannerProps> = ({ title, description, cta, className }) => {
  return (
    <div 
      className={`p-4 mt-4 bg-neutral-100 rounded-lg border border-neutral-200/80 text-center ${className}`} 
      role="complementary" 
      aria-label="Advertisement"
    >
      <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Ad</span>
      <div className="mt-2">
        <h4 className="font-bold text-neutral-800">{title}</h4>
        <p className="text-sm text-neutral-600 mt-1">{description}</p>
        <a 
          href="#" 
          onClick={(e) => e.preventDefault()} 
          className="inline-block mt-3 px-4 py-2 text-sm font-semibold text-white bg-secondary rounded-md hover:bg-secondary-hover transition-colors"
        >
          {cta}
        </a>
      </div>
    </div>
  );
};

export default AdBanner;