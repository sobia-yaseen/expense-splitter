import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareLink: string;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, shareLink }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Share Expense Summary</h3>
      <p className="text-sm text-gray-600 mb-4">
        Anyone with this public link will be able to view a read-only version of the current expense summary.
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          readOnly
          value={shareLink}
          className="flex-grow bg-gray-100 border border-gray-300 text-gray-700 text-sm rounded-lg block w-full p-2.5 focus:outline-none"
          onFocus={(e) => e.target.select()}
        />
        <Button onClick={handleCopy} className="w-full sm:w-auto">
          {copied ? 'Copied!' : 'Copy Link'}
        </Button>
      </div>
    </Modal>
  );
};

export default ShareModal;