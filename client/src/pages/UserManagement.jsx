import { useEffect, useState } from 'react';
import { fetchUsers, setUserBlocked, updateUserRole } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const RoleBadge = ({ role }) => {
  const colors = {
    admin: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    company: 'bg-amber-100 text-amber-700 border-amber-200',
    user: 'bg-slate-100 text-slate-700 border-slate-200'
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${colors[role] || colors.user}`}
    >
      {role || 'user'}
    </span>
  );
};

const BlockBadge = ({ blocked }) => {
  if (!blocked) {
    return null;
  }
  return (
    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
      Blocked
    </span>
  );
};

const UserManagement = () => {
  const { token, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(null); // userId currently being updated

  useEffect(() => {
    let isMounted = true;
    const loadUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchUsers(token);
        if (isMounted) {
          setUsers(data.users || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (token && user?.role === 'admin') {
      loadUsers();
    }

    return () => {
      isMounted = false;
    };
  }, [token, user]);

  return (
    <div className="w-full max-w-5xl rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">User Management</h1>
          <p className="text-sm text-slate-500">
            View all users, change roles, and block/unblock accounts.
          </p>
        </div>
      </div>

      {loading && <p className="text-sm text-slate-600">Loading users...</p>}
      {error && <p className="text-sm text-rose-500">Error: {error}</p>}

      {!loading && !error && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-900">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Name</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Email</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Role</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">{u.name || '—'}</td>
                  <td className="px-4 py-3 text-slate-800">{u.email}</td>
                  <td className="px-4 py-3">
                    <RoleBadge role={u.role} />
                  </td>
                  <td className="px-4 py-3">
                    <BlockBadge blocked={u.isBlocked} />
                  </td>
                  <td className="px-4 py-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-slate-500">Role</label>
                      <select
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800"
                        value={u.role}
                        disabled={saving === u._id}
                        onChange={async (e) => {
                          const newRole = e.target.value;
                          setSaving(u._id);
                          try {
                            const updated = await updateUserRole(u._id, newRole, token);
                            setUsers((prev) =>
                              prev.map((item) => (item._id === u._id ? updated.user : item))
                            );
                          } catch (err) {
                            setError(err.message);
                          } finally {
                            setSaving(null);
                          }
                        }}
                      >
                        <option value="user">User</option>
                        <option value="company">Company</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      className={`rounded px-3 py-1 text-sm font-medium transition ${
                        u.isBlocked
                          ? 'border border-emerald-500 text-emerald-700 hover:bg-emerald-50'
                          : 'border border-rose-500 text-rose-700 hover:bg-rose-50'
                      }`}
                      disabled={saving === u._id}
                      onClick={async () => {
                        setSaving(u._id);
                        try {
                          const updated = await setUserBlocked(u._id, !u.isBlocked, token);
                          setUsers((prev) =>
                            prev.map((item) => (item._id === u._id ? updated.user : item))
                          );
                        } catch (err) {
                          setError(err.message);
                        } finally {
                          setSaving(null);
                        }
                      }}
                    >
                      {u.isBlocked ? 'Unblock' : 'Block'}
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-slate-500">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
