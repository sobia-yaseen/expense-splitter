import React, { useState, useEffect } from 'react';
import type { Category } from '../types';
import Modal from './Modal';
import Button from './Button';

interface DeleteCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: Category | null;
  otherCategories: Category[];
  onConfirm: (reassignToId: string) => void;
}

const DeleteCategoryModal: React.FC<DeleteCategoryModalProps> = ({
  isOpen,
  onClose,
  category,
  otherCategories,
  onConfirm,
}) => {
  const [reassignToId, setReassignToId] = useState('');

  useEffect(() => {
    if (otherCategories.length > 0) {
      setReassignToId(otherCategories[0].id);
    } else {
      setReassignToId('');
    }
  }, [otherCategories]);

  if (!isOpen || !category) return null;
  
  if (otherCategories.length === 0) {
    return (
       <Modal isOpen={isOpen} onClose={onClose}>
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-2">Cannot Delete {category.name}</h3>
        <p className="text-sm text-gray-600 mb-4">
          This is your only category and it's currently in use. Please add another category before deleting this one.
        </p>
         <div className="mt-5 text-right">
            <Button onClick={onClose}>
              OK
            </Button>
        </div>
      </Modal>
    );
  }

  const handleReassign = () => {
    if (reassignToId) {
      onConfirm(reassignToId);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3 className="text-lg font-medium leading-6 text-gray-900 mb-2">Delete "{category.name}" category?</h3>
      <p className="text-sm text-gray-600 mb-4">
        This category is used in some expenses. To delete it, you must reassign those expenses to another category.
      </p>

      <div className="p-4 bg-gray-50 rounded-lg mb-4 space-y-2">
        <label htmlFor="reassign-category-select" className="block text-sm font-medium text-gray-700">
          Reassign expenses to:
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            id="reassign-category-select"
            value={reassignToId}
            onChange={(e) => setReassignToId(e.target.value)}
            className="flex-grow bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5"
          >
            {otherCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <Button onClick={handleReassign} disabled={!reassignToId} variant="danger">
            Reassign & Delete
          </Button>
        </div>
      </div>

      <div className="mt-5 text-center">
        <button onClick={onClose} className="text-sm text-gray-500 hover:underline font-medium">
          Cancel
        </button>
      </div>
    </Modal>
  );
};

export default DeleteCategoryModal;
