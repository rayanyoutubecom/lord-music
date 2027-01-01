import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AdminHeader } from '../../components/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../components/Toast';
import { Artwork } from '../../components/Artwork';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';
import { Language, User } from '../../types/models';

export const AdminUsersPage: React.FC = () => {
  const { openMobileMenu } = useOutletContext<{ openMobileMenu: () => void }>();
  const { t, formatNumber } = useLanguage();
  const { db, repo } = useContent();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Deactivated'>('All');
  const [selectedUserId, setSelectedUserId] = useState<string>(db.users[0]?.id ?? '');
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.users.filter((u) => {
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [db.users, search, statusFilter]);

  const selectedUser = db.users.find((u) => u.id === selectedUserId) ?? filtered[0];

  const handleToggleStatus = (u: User) => {
    const next = u.status === 'Active' ? 'Deactivated' : 'Active';
    repo.updateUser(u.id, { status: next });
    notify(`${u.fullName} set to ${next}.`, next === 'Active' ? 'success' : 'warning');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    repo.updateUser(editUser.id, {
      fullName: editUser.fullName,
      email: editUser.email,
      preferredLanguage: editUser.preferredLanguage,
    });
    notify(`Updated account for ${editUser.fullName}.`, 'success');
    setEditUser(null);
  };

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={t('admin_users_title')}
        subtitle={t('admin_users_sub')}
        onOpenMenu={openMobileMenu}
      />

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg">
        {/* Search & Filter */}
        <section className="bg-surface-container border border-outline rounded-xl p-gutter-md flex flex-wrap items-center gap-gutter-sm">
          <div className="relative flex-1 min-w-[220px]">
            <Icon name="search" className="text-title-md text-on-surface-variant absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, username, email..."
              className="w-full bg-surface-container-high border border-outline rounded-md py-2 ps-9 pe-3 text-body-sm text-on-surface"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Deactivated')}
            className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-sm text-on-surface"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Deactivated">Deactivated</option>
          </select>
        </section>

        {/* Table + User Details Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <div className="lg:col-span-2 bg-surface-container border border-outline rounded-xl overflow-x-auto">
            <table className="w-full min-w-[600px] text-start">
              <thead>
                <tr className="border-b border-outline font-label text-label-sm uppercase text-on-surface-variant">
                  <th className="py-3 px-4 text-start">User</th>
                  <th className="py-3 px-4 text-start">Lang</th>
                  <th className="py-3 px-4 text-start">Hours</th>
                  <th className="py-3 px-4 text-start">Status</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {filtered.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => setSelectedUserId(u.id)}
                    className={`cursor-pointer hover:bg-surface-container-high transition-colors ${
                      selectedUser?.id === u.id ? 'bg-surface-container-high/70' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Artwork src={u.avatarUrl} alt={u.fullName} className="w-10 h-10 rounded-full object-cover shrink-0" fallbackIcon="person" />
                        <div>
                          <p className="font-title text-title-md text-on-surface">{u.fullName}</p>
                          <p className="font-body text-body-sm text-on-surface-variant">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-label text-label-sm uppercase">{u.preferredLanguage}</td>
                    <td className="py-3 px-4 font-label text-label-sm tabular-nums">{formatNumber(u.listeningHours)}h</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${u.status === 'Active' ? 'bg-success/15 text-success' : 'bg-error/15 text-error'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="inline-flex gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          title={u.status === 'Active' ? 'Deactivate' : 'Activate'}
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-warning inline-flex items-center justify-center"
                        >
                          <Icon name={u.status === 'Active' ? 'block' : 'check_circle'} className="text-body-lg" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditUser({ ...u })}
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary inline-flex items-center justify-center"
                        >
                          <Icon name="edit" className="text-body-lg" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          className="w-8 h-8 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-error inline-flex items-center justify-center"
                        >
                          <Icon name="delete" className="text-body-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedUser && (
            <aside className="bg-surface-container border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md self-start">
              <div className="flex items-center gap-3">
                <Artwork src={selectedUser.avatarUrl} alt={selectedUser.fullName} className="w-16 h-16 rounded-full object-cover border border-outline shrink-0" fallbackIcon="person" />
                <div className="min-w-0">
                  <h2 className="font-title text-title-lg text-on-surface truncate">{selectedUser.fullName}</h2>
                  <p className="font-body text-body-sm text-on-surface-variant truncate">{selectedUser.username}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-body-sm">
                <div className="bg-surface-container-high p-3 rounded-lg">
                  <p className="text-on-surface-variant">Listening</p>
                  <p className="font-title text-title-md text-on-surface tabular-nums">{formatNumber(selectedUser.listeningHours)}h</p>
                </div>
                <div className="bg-surface-container-high p-3 rounded-lg">
                  <p className="text-on-surface-variant">Favorites</p>
                  <p className="font-title text-title-md text-on-surface tabular-nums">{formatNumber(selectedUser.favoriteTracks)}</p>
                </div>
                <div className="bg-surface-container-high p-3 rounded-lg">
                  <p className="text-on-surface-variant">Playlists</p>
                  <p className="font-title text-title-md text-on-surface tabular-nums">{formatNumber(selectedUser.createdPlaylists)}</p>
                </div>
                <div className="bg-surface-container-high p-3 rounded-lg">
                  <p className="text-on-surface-variant">Joined</p>
                  <p className="font-title text-body-md text-on-surface tabular-nums">{selectedUser.registeredDate}</p>
                </div>
              </div>
              <div className="border-t border-outline pt-gutter-sm">
                <p className="font-label text-label-sm text-on-surface-variant mb-2">Recent Listening</p>
                <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface">
                  {selectedUser.recentHistory.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Icon name="music_note" className="text-body-md text-primary" />
                      <span className="truncate">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </main>

      {/* Edit User Modal */}
      <Modal
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title="Edit User Information"
      >
        {editUser && (
          <form onSubmit={handleSaveEdit} className="flex flex-col gap-gutter-md">
            <input
              type="text"
              value={editUser.fullName}
              onChange={(e) => setEditUser({ ...editUser, fullName: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-md text-on-surface"
            />
            <input
              type="email"
              value={editUser.email}
              onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-md text-on-surface"
            />
            <select
              value={editUser.preferredLanguage}
              onChange={(e) => setEditUser({ ...editUser, preferredLanguage: e.target.value as Language })}
              className="bg-surface-container-high border border-outline rounded-md px-3 py-2 text-body-md text-on-surface"
            >
              <option value="en">English</option>
              <option value="fa">Persian (فارسی)</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditUser(null)}
                className="px-4 py-2 rounded-full border border-outline text-on-surface-variant font-label text-label-md"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"
              >
                {t('save_changes')}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete User Account"
      >
        {deleteTarget && (
          <div className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-on-surface-variant">
              Delete account for <strong className="text-on-surface">{deleteTarget.fullName}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-full border border-outline text-on-surface-variant font-label text-label-md"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  repo.deleteUser(deleteTarget.id);
                  notify(`Deleted user "${deleteTarget.fullName}".`, 'info');
                  setDeleteTarget(null);
                }}
                className="px-5 py-2 rounded-full bg-error text-on-surface font-label text-label-md"
              >
                {t('delete')}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
