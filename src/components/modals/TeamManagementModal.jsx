import { useState } from 'react';
import { X, UserPlus, Trash2, Shield, User, Edit2, Plus, Lock } from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useBoardStore } from '../../store/boardStore';
import { useUserStore } from '../../store/userStore';
import { useBoardActions } from '../../hooks/useBoardActions';
import { showToast } from '../ui/Toast';

export function TeamManagementModal() {
  const teamManagementOpen = useUIStore((state) => state.teamManagementOpen);
  const setTeamManagementOpen = useUIStore((state) => state.setTeamManagementOpen);
  const setUpgradeModalOpen = useUIStore((state) => state.setUpgradeModalOpen);
  const setUpgradeTargetTier = useUIStore((state) => state.setUpgradeTargetTier);
  const currentUser = useUserStore((state) => state.currentUser);
  
  const plan = currentUser?.plan || 'FREE';
  const limits = {
    FREE: 3,
    PREMIUM: 15,
    PRO: Infinity
  };
  const currentLimit = limits[plan];

  const board = useBoardStore((state) => state.board);
  const { addAssignee, editAssignee, deleteAssignee, transferOwnership } = useBoardActions();

  const membersMap = board?.members || {};
  const memberOrder = board?.memberOrder || [];
  let members = memberOrder.map(id => membersMap[id]).filter(Boolean);
  
  // Defensively ensure the current user is always shown as the default account holder
  if (currentUser && !members.some(m => m.id === currentUser.id)) {
    members = [
      {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        avatar: currentUser.avatar,
        role: 'Owner'
      },
      ...members
    ];
  }
  
  const memberCount = members.length;
  const limitReached = memberCount >= currentLimit;

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({ name: '', email: '', avatar: '' });

  if (!teamManagementOpen) return null;

  const handleClose = () => {
    setTeamManagementOpen(false);
    setIsAdding(false);
    setEditingId(null);
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', avatar: '' });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      showToast('Name and email are required', 'error');
      return;
    }

    if (editingId) {
      editAssignee(editingId, {
        name: formData.name,
        email: formData.email,
        avatar: formData.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(formData.name)}`
      });
    } else {
      addAssignee({
        name: formData.name,
        email: formData.email,
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(formData.name + Math.random())}`,
        role: 'Member'
      });
    }
    resetForm();
  };

  const handleRemove = (member) => {
    if (member.role === 'Owner') {
      showToast('Workspace owner cannot be deleted. Transfer ownership first.', 'error');
      return;
    }
    if (members.length <= 1) {
      showToast('Workspace must contain at least one member.', 'error');
      return;
    }
    deleteAssignee(member.id, null);
  };

  const handleTransferOwnership = (member) => {
    const owner = members.find(m => m.role === 'Owner');
    if (!owner) return;
    if (window.confirm(`Are you sure you want to transfer ownership to ${member.name}? You will become a normal member.`)) {
      transferOwnership(owner.id, member.id);
    }
  };

  const handleEditClick = (member) => {
    if (member.role === 'Owner') {
      showToast('Owner details cannot be edited here', 'warning');
      return;
    }
    setFormData({ name: member.name, email: member.email, avatar: member.avatar });
    setEditingId(member.id);
    setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md rounded-xl border border-fs-border bg-fs-canvas shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-fs-border px-5 py-4 bg-fs-surface">
          <div className="flex items-center gap-2 text-fs-text-1">
            <User size={18} className="text-fs-text-2" />
            <h2 className="text-[15px] font-bold tracking-tight">Team Management</h2>
            <span className="ml-2 px-2 py-0.5 rounded-full bg-fs-canvas border border-fs-border text-[11px] font-mono text-fs-text-2">
              {memberCount} / {currentLimit === Infinity ? 'Unlimited' : currentLimit}
            </span>
          </div>
          <button
            onClick={handleClose}
            className="rounded-md p-1.5 text-fs-text-3 hover:bg-fs-elevated hover:text-fs-text-1 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-4 max-h-[60vh] overflow-y-auto">
          
          {!isAdding && !editingId ? (
            <>
              {/* Member List */}
              <div className="flex flex-col gap-2">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 rounded-lg border border-fs-border bg-fs-surface group transition-colors hover:border-fs-border-mid">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img 
                        src={member.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}`} 
                        alt="" 
                        className="w-9 h-9 rounded-full bg-fs-elevated shrink-0 object-cover" 
                        onError={(e) => {
                          const initials = member.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                          e.target.nextSibling.textContent = initials;
                        }}
                      />
                      <div className="w-9 h-9 rounded-full bg-fs-elevated border border-fs-border items-center justify-center text-[12px] font-bold text-fs-text-1 shrink-0 hidden">
                        {member.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U'}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-semibold text-fs-text-1 truncate">
                            {member.name} {currentUser?.id === member.id && <span className="text-fs-text-3 font-normal ml-1">(You)</span>}
                          </span>
                          {member.role === 'Owner' && (
                            <span className="ml-1 rounded border border-[#14B8A6] bg-[#14B8A6]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#14B8A6] tracking-wider uppercase">Owner</span>
                          )}
                        </div>
                        <span className="text-[11px] text-fs-text-3 truncate">{member.email}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {member.role !== 'Owner' && (
                        <>
                          <button
                            onClick={() => handleTransferOwnership(member)}
                            className="p-1.5 text-fs-text-3 hover:text-fs-iris-400 rounded-md hover:bg-fs-iris-400/10 transition-colors mr-2"
                            title="Transfer Ownership"
                          >
                            <Shield size={13} />
                          </button>
                          <button
                            onClick={() => handleEditClick(member)}
                            className="p-1.5 text-fs-text-3 hover:text-fs-text-1 rounded-md hover:bg-fs-elevated transition-colors"
                            title="Edit Member"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleRemove(member)}
                            className={`p-1.5 text-fs-danger hover:text-red-400 rounded-md hover:bg-fs-danger-bg transition-colors ${members.length <= 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                            title="Remove Member"
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {limitReached ? (
                <div className="mt-4 p-4 border border-[#14B8A6]/20 bg-[#14B8A6]/5 rounded-xl text-center flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-[#14B8A6]/10 flex items-center justify-center mb-3">
                    <Lock size={18} className="text-[#14B8A6]" />
                  </div>
                  <h3 className="text-[14px] font-bold text-fs-text-1 mb-1">Team Limit Reached</h3>
                  <p className="text-[12px] text-fs-text-2 mb-4 max-w-[240px]">
                    {plan === 'FREE' 
                      ? 'Free plan supports up to 3 team members.' 
                      : 'Premium plan supports up to 15 team members.'}
                  </p>
                  <button
                    onClick={() => {
                      setUpgradeTargetTier(plan === 'FREE' ? 'PREMIUM' : 'PRO');
                      setUpgradeModalOpen(true);
                      handleClose();
                    }}
                    className="w-full bg-[#14B8A6] hover:bg-[#0D9488] text-black text-[13px] font-semibold h-9 rounded-lg transition-colors cursor-pointer"
                  >
                    Upgrade to {plan === 'FREE' ? 'Premium' : 'Pro'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsAdding(true)}
                  className="mt-2 flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-dashed border-fs-border-hi text-[13px] font-medium text-fs-text-2 hover:border-fs-iris-400 hover:text-fs-iris-400 transition-all bg-transparent cursor-pointer"
                >
                  <Plus size={15} />
                  <span>Add Member</span>
                </button>
              )}
            </>
          ) : (
            /* Add/Edit Form */
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-full bg-fs-iris-400/10 flex items-center justify-center">
                  <UserPlus size={16} className="text-fs-iris-400" />
                </div>
                <h3 className="text-[14px] font-semibold text-fs-text-1">
                  {editingId ? 'Edit Member' : 'Add New Member'}
                </h3>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-fs-text-2 mb-1.5">Full Name <span className="text-fs-danger">*</span></label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full h-9 bg-fs-surface border border-fs-border rounded-md px-3 text-[13px] text-fs-text-1 focus:outline-none focus:border-fs-iris-400"
                    placeholder="e.g. Prathamesh More"
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-fs-text-2 mb-1.5">Email Address <span className="text-fs-danger">*</span></label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full h-9 bg-fs-surface border border-fs-border rounded-md px-3 text-[13px] text-fs-text-1 focus:outline-none focus:border-fs-iris-400"
                    placeholder="prathamesh@example.com"
                    required
                  />
                </div>
                {editingId && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-fs-text-2 mb-1.5">Avatar</label>
                    <div className="flex items-center gap-3">
                      <img 
                        src={formData.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(formData.name)}`} 
                        alt="Avatar preview" 
                        className="w-9 h-9 rounded-full bg-fs-elevated object-cover border border-fs-border"
                        onError={(e) => {
                          const initials = formData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                          e.target.nextSibling.textContent = initials;
                        }}
                      />
                      <div className="w-9 h-9 rounded-full bg-fs-elevated border border-fs-border items-center justify-center text-[12px] font-bold text-fs-text-1 hidden">
                        {formData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U'}
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${Math.random()}` })}
                        className="px-3 py-1.5 text-[12px] font-semibold text-fs-text-2 border border-fs-border rounded hover:bg-fs-surface-hover transition-colors"
                      >
                        Generate New Avatar
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-[12px] font-semibold text-fs-text-2 hover:text-fs-text-1 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-[12px] font-semibold bg-fs-iris-400 hover:bg-fs-iris-600 text-[#050505] rounded-md transition-colors shadow-sm cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Add Member'}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
