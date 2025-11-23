import React from 'react';

interface ConfirmationModalProps {
    isOpen: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    taskTitle: string;
    newStatus: string;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onConfirm, onCancel, taskTitle, newStatus }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay animate-fade-in" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="confirmation-title">
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2 id="confirmation-title" className="text-xl font-bold text-[--color-text-primary] mb-4">Confirm Move</h2>
                <p className="text-[--color-text-secondary] mb-6">
                    Are you sure you want to move the task <strong className="text-[--color-text-primary]">{taskTitle}</strong> to the <strong className="text-[--color-text-primary]">{newStatus}</strong> column?
                </p>
                <div className="flex justify-end gap-4">
                    <button
                        onClick={onCancel}
                        className="bg-[--color-surface-secondary] font-semibold py-2 px-6 rounded-lg hover:bg-[--color-border] transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="bg-[--color-primary] text-[--color-text-on-primary] font-semibold py-2 px-6 rounded-lg hover:bg-[--color-primary-hover] transition-colors"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
};