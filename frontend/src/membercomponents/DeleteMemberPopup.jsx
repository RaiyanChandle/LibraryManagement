import React from 'react';

const DeleteMemberPopup = ({ isOpen, onClose, onDelete, loading, member }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8 relative flex flex-col gap-4 items-center">
        <span className="text-lg font-bold text-red-700 mb-2">Delete Member</span>
        <span className="text-neutral-700 text-center">Are you sure you want to delete this member?</span>
        {member && (
          <div className="w-full bg-gray-50 rounded-lg p-4 mt-2 mb-2 border border-gray-200">
            <div className="mb-1 text-base text-gray-800"><b>Name:</b> {member.name}</div>
            <div className="mb-1 text-base text-gray-800"><b>Email:</b> {member.email}</div>
            <div className="mb-1 text-base text-gray-800"><b>Member ID:</b> {member.memberId}</div>
          </div>
        )}
        <div className="flex gap-4 mt-2">
          <button
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            onClick={onDelete}
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
          <button
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteMemberPopup;
