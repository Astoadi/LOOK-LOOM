import React from 'react';
import { Share2, Check } from 'lucide-react';

export default function ShareButton({ title = 'LookLoom', onCopied }) {
  const [copied, setCopied] = React.useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        onCopied?.('Link copied to clipboard.');
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // User cancelled native share sheet
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-sm font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] text-[#1f1b16] dark:text-[#efe9de] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] transition-colors duration-150 cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="w-4 h-4 stroke-[1.5] text-[#16a34a] dark:text-[#4cc38a]" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Share2 className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b]" aria-hidden="true" />
          <span>Share</span>
        </>
      )}
    </button>
  );
}
