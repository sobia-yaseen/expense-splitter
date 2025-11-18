import React from 'react';
import Modal from './Modal';
import Button from './Button';
import CategoryForm from './CategoryForm';
import type { Category } from '../types';

interface CategoryManagerModalProps {
    isOpen: boolean;
    onClose: () => void;
    categories: Category[];
    onSave: (data: { id?: string; name: string }) => void;
    onDelete: (id: string) => void;
    categoryToEdit: Category | null;
    setCategoryToEdit: (category: Category | null) => void;
}

const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({ isOpen, onClose, categories, onSave, onDelete, categoryToEdit, setCategoryToEdit }) => {
    const handleClose = () => {
        setCategoryToEdit(null); // Reset edit state on close
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose}>
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Manage Categories</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold mb-2 text-gray-600">Existing Categories</h4>
                    {categories.length > 0 ? (
                        <ul className="space-y-2 max-h-64 overflow-y-auto pr-2 border-r border-gray-200">
                            {categories.map(c => (
                                <li key={c.id} className="flex justify-between items-center bg-gray-100 p-2 rounded-lg">
                                    <span className="font-medium text-gray-700 text-sm break-all mr-2">{c.name}</span>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <button onClick={() => setCategoryToEdit(c)} className="text-xs text-blue-500 hover:text-blue-700 font-semibold">EDIT</button>
                                        <button onClick={() => onDelete(c.id)} className="text-xs text-red-500 hover:text-red-700 font-semibold">DELETE</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500 italic">No categories added yet.</p>
                    )}
                </div>
                <div>
                     <h4 className="font-semibold mb-2 text-gray-600">{categoryToEdit ? 'Edit Category' : 'Add New Category'}</h4>
                     <CategoryForm onSave={onSave} initialData={categoryToEdit} />
                     {categoryToEdit && (
                         <button onClick={() => setCategoryToEdit(null)} className="text-sm text-gray-500 hover:underline mt-2">
                             Cancel Edit
                         </button>
                     )}
                </div>
            </div>
        </Modal>
    );
};

export default CategoryManagerModal;
