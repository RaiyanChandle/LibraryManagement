import React, { useState, useEffect } from 'react';
import { IconSearch, IconEdit, IconTrash, IconQrcode, IconUserPlus } from '@tabler/icons-react';
import axios from 'axios';
import CreateMemberPopup from '../../membercomponents/CreateMemberPopup';
import MemberQRCodePopup from '../../membercomponents/MemberQRCodePopup';
import DeleteMemberPopup from '../../membercomponents/DeleteMemberPopup';
import EditMemberPopup from '../../membercomponents/EditMemberPopup';

const ITEMS_PER_PAGE = 7;

const MembersPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateMember, setShowCreateMember] = useState(false);
  const [selectedQR, setSelectedQR] = useState(null);
  const [showDeleteMember, setShowDeleteMember] = useState(false);
  const [showEditMember, setShowEditMember] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    fetchMembers();
    // eslint-disable-next-line
  }, [currentPage, searchQuery]);

  const fetchMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('librarian_token');
      const res = await axios.get(`http://localhost:3000/api/librarian/members`, {
        params: { page: currentPage, limit: ITEMS_PER_PAGE, search: searchQuery },
        headers: { Authorization: `Bearer ${token}` }
      });
      setMembers(res.data.members);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError('Failed to load members.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMember = async (id) => {
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('librarian_token');
      await axios.delete(`http://localhost:3000/api/librarian/members/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowDeleteMember(false);
      setSelectedMember(null);
      fetchMembers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete member.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openDeleteMemberModal = (member) => {
    setSelectedMember(member);
    setShowDeleteMember(true);
  };
  const closeDeleteMemberModal = () => {
    setShowDeleteMember(false);
    setSelectedMember(null);
  };

  const openEditMemberModal = (member) => {
    setSelectedMember(member);
    setShowEditMember(true);
  };
  const closeEditMemberModal = () => {
    setShowEditMember(false);
    setSelectedMember(null);
  };
  const handleEditSuccess = () => {
    setShowEditMember(false);
    setSelectedMember(null);
    fetchMembers();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchMembers();
  };

  const handleMemberCreated = () => {
    setShowCreateMember(false);
    fetchMembers();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] p-6 overflow-hidden w-full">
      <div className="w-full flex flex-col space-y-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Members Management</h1>
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0 md:space-x-4">
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IconSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search members by name, email, or phone..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-chartreuse-yellow-500 focus:border-transparent"
              />
            </div>
          </form>
          <button
            onClick={() => setShowCreateMember(true)}
            className="flex items-center justify-center px-4 py-2 bg-chartreuse-yellow-600 text-white rounded-lg hover:bg-chartreuse-yellow-700 transition-colors whitespace-nowrap"
          >
            <IconUserPlus className="w-5 h-5 mr-2" />
            Create New Member
          </button>
        </div>
      </div>
      <div className="flex-1 bg-white rounded-xl shadow overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-chartreuse-yellow-500"></div>
            </div>
          ) : error ? (
            <div className="p-4 text-red-600">{error}</div>
          ) : members.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No members found</div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member ID</th>
<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {members.map((member) => (
                  <tr key={member._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{member.name}</td>
<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">{member.memberId}</td>
<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{member.email}</td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => setSelectedQR({ ...member, qrCode: member.qrCode || member.email, memberId: member.memberId })}
                          className="text-blue-600 hover:text-blue-800"
                          title="View QR Code"
                        >
                          <IconQrcode className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => openEditMemberModal(member)}
                          className="text-gray-600 hover:text-gray-800"
                          title="Edit Member"
                        >
                          <IconEdit className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => openDeleteMemberModal(member)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete Member"
                        >
                          <IconTrash className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-6 py-3 flex items-center justify-between border-t border-gray-200">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * ITEMS_PER_PAGE, members.length + (currentPage - 1) * ITEMS_PER_PAGE)}
                  </span>{' '}
                  of <span className="font-medium">{members.length + (currentPage - 1) * ITEMS_PER_PAGE}</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <span className="sr-only">Previous</span>
                    &larr;
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          currentPage === pageNum
                            ? 'z-10 bg-chartreuse-yellow-50 border-chartreuse-yellow-500 text-chartreuse-yellow-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <span className="sr-only">Next</span>
                    &rarr;
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Create Member Popup */}
      {showCreateMember && (
        <CreateMemberPopup onClose={() => setShowCreateMember(false)} onMemberCreated={handleMemberCreated} />
      )}
      {/* QR Code Popup */}
      {selectedQR && (
        <MemberQRCodePopup member={selectedQR} onClose={() => setSelectedQR(null)} />
      )}
      {/* Delete Member Popup */}
      {showDeleteMember && (
        <DeleteMemberPopup
          isOpen={showDeleteMember}
          onClose={closeDeleteMemberModal}
          loading={deleteLoading}
          onDelete={() => handleDeleteMember(selectedMember._id)}
          member={selectedMember}
        />
      )}
      {/* Edit Member Popup */}
      {showEditMember && (
        <EditMemberPopup
          isOpen={showEditMember}
          onClose={closeEditMemberModal}
          member={selectedMember}
          onMemberUpdated={handleEditSuccess}
        />
      )}
    </div>
  );
};

export default MembersPage;
