import React, { useState, useEffect } from 'react';
import Button from './Button';
import type { Participant } from '../types';

interface ParticipantFormProps {
  onSave: (data: { id?: string; name: string }) => void;
  initialData?: Participant | null;
}

const ParticipantForm: React.FC<ParticipantFormProps> = ({ onSave, initialData }) => {
  const [name, setName] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
    } else {
      setName('');
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ id: initialData?.id, name: name.trim() });
    if (!initialData) {
      setName('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="participant-name" className="block text-sm font-medium text-gray-700">
          Participant Name
        </label>
        <input
          type="text"
          id="participant-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
          placeholder="e.g., Jane Doe"
          required
        />
      </div>
      <Button type="submit" className="w-full">
        {initialData ? 'Save Changes' : 'Add Participant'}
      </Button>
    </form>
  );
};

export default ParticipantForm;