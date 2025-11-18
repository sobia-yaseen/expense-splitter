import React, { useState, useEffect } from 'react';
import type { Participant } from '../types';
import Modal from './Modal';
import Button from './Button';

interface DeleteParticipantModalProps {
  isOpen: boolean;
  onClose: () => void;
  participant: Participant | null;
  otherParticipants: Participant[];
  onConfirm: (method: 'reassign' | 'deleteExpenses', reassignToId?: string) => void;
}

const DeleteParticipantModal: React.FC<DeleteParticipantModalProps> = ({
  isOpen,
  onClose,
  participant,
  otherParticipants,
  onConfirm,
}) => {
  const [reassignToId, setReassignToId] = useState('');

  useEffect(() => {
    if (otherParticipants.length > 0) {
      setReassignToId(otherParticipants[0].id);
    } else {
      setReassignToId('');
    }
  }, [otherParticipants]);

  if (!isOpen || !participant) return null;

  const handleReassign = () => {
    if (reassignToId) {
      onConfirm('reassign', reassignToId);
    }
  };

  const handleDeleteExpenses = () => {
    onConfirm('deleteExpenses');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3 className="text-lg font-medium leading-6 text-gray-900 mb-2">Delete {participant.name}?</h3>
      <p className="text-sm text-gray-600 mb-4">
        {participant.name} has paid for some expenses. To remove them, you need to either reassign their expenses to someone else, or delete those expenses entirely.
      </p>

      {otherParticipants.length > 0 && (
        <div className="p-4 bg-gray-50 rounded-lg mb-4 space-y-2">
          <label htmlFor="reassign-select" className="block text-sm font-medium text-gray-700">
            1. Reassign expenses to:
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              id="reassign-select"
              value={reassignToId}
              onChange={(e) => setReassignToId(e.target.value)}
              className="flex-grow bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5"
            >
              {otherParticipants.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <Button onClick={handleReassign} disabled={!reassignToId}>
              Reassign & Delete
            </Button>
          </div>
        </div>
      )}

      <div className="p-4 bg-red-50 rounded-lg space-y-2">
        <p className="block text-sm font-medium text-gray-700">
          2. Or, delete all expenses paid by {participant.name}:
        </p>
        <Button onClick={handleDeleteExpenses} variant="danger" className="w-full">
          Delete Their Expenses & Delete Participant
        </Button>
      </div>

      <div className="mt-5 text-center">
        <button onClick={onClose} className="text-sm text-gray-500 hover:underline font-medium">
          Cancel
        </button>
      </div>
    </Modal>
  );
};

export default DeleteParticipantModal;