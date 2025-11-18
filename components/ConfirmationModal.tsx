import React from 'react';
import Modal from './Modal';
import Button from './Button';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: React.ReactNode;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, children }) => {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3 className="text-lg font-medium leading-6 text-gray-900 mb-2">{title}</h3>
      <div className="text-sm text-gray-600 mb-4">
        {children}
      </div>
      <div className="flex justify-end gap-3 mt-5">
        <button 
          onClick={onClose} 
          className="px-4 py-2 rounded-md font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
        >
          Cancel
        </button>
        <Button onClick={onConfirm} variant="danger">
          Confirm
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
