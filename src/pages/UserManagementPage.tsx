import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, X, Search } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Fleet Manager" | "Technician" | "Viewer";
  department: string;
  status: "Active" | "Inactive";
  lastLogin: string;
}

const INITIAL_USERS: User[] = [
  { id: "U001", name: "Nagaraj Bhat", email: "nagaraj@perspectiv.in", role: "Admin", department: "IT", status: "Active", lastLogin: "2024-02-05" },
  { id: "U002", name: "Harsh Saini", email: "harsh@perspectiv.in", role: "Fleet Manager", department: "Operations", status: "Active", lastLogin: "2024-02-04" },
  { id: "U003", name: "Sathvik KS", email: "sathvik@perspectiv.in", role: "Technician", department: "Support", status: "Active", lastLogin: "2024-02-05" },
  { id: "U004", name: "Shrihari Shurpali", email: "shrihari@perspectiv.in", role: "Fleet Manager", department: "Operations", status: "Active", lastLogin: "2024-02-03" },
  { id: "U005", name: "Shrinidhi A", email: "shrinidhi@perspectiv.in", role: "Technician", department: "Support", status: "Active", lastLogin: "2024-02-05" },
  { id: "U006", name: "Bhargav Hegde", email: "bhargav@perspectiv.in", role: "Viewer", department: "Finance", status: "Active", lastLogin: "2024-02-02" },
  { id: "U007", name: "Raghu Bhat", email: "raghu@perspectiv.in", role: "Technician", department: "Support", status: "Inactive", lastLogin: "2024-01-28" },
  { id: "U008", name: "Prajwal K", email: "prajwal@perspectiv.in", role: "Fleet Manager", department: "Operations", status: "Active", lastLogin: "2024-02-05" },
  { id: "U009", name: "Subramanya Shastri", email: "subramanya@perspectiv.in", role: "Viewer", department: "Marketing", status: "Active", lastLogin: "2024-02-05" },
  {id: "U010", name: "Goutham Bhat", email: "goutham@perspectiv.in", role: "Viewer", department: "Marketing", status: "Active", lastLogin: "2024-02-05" },
  {id: "U011", name: "Aravindhan B", email: "aravindhan@perspectiv.in", role: "Viewer", department: "Marketing", status: "Active", lastLogin: "2024-02-05" },
];

export function UserManagementPage() {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "Admin" | "Fleet Manager" | "Technician" | "Viewer">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "Active" | "Inactive">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<Omit<User, "id" | "lastLogin">>({
    name: "",
    email: "",
    role: "Viewer",
    department: "",
    status: "Active",
  });

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = 
        user.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.role.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRoleFilter = filterRole === "all" || 
        (filterRole === "Admin" && user.role === "Admin") ||
        (filterRole === "Fleet Manager" && user.role === "Fleet Manager") ||
        (filterRole === "Technician" && user.role === "Technician") ||
        (filterRole === "Viewer" && user.role === "Viewer");

      const matchesStatusFilter = filterStatus === "all" || 
        (filterStatus === "Active" && user.status === "Active") ||
        (filterStatus === "Inactive" && user.status === "Inactive");

      return matchesSearch && matchesRoleFilter && matchesStatusFilter;
    });
  }, [users, searchQuery, filterRole, filterStatus]);

  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);
  const displayUsers = filteredUsers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({
      name: "",
      email: "",
      role: "Viewer",
      department: "",
      status: "Active",
    });
    setIsModalOpen(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      status: user.status,
    });
    setIsModalOpen(true);
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter((u) => u.id !== userId));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingUser) {
      // Update existing user
      setUsers(users.map((u) =>
        u.id === editingUser.id
          ? { ...editingUser, ...formData }
          : u
      ));
    } else {
      // Add new user
      const newUser: User = {
        id: `U${String(users.length + 1).padStart(3, "0")}`,
        ...formData,
        lastLogin: new Date().toISOString().split("T")[0],
      };
      setUsers([...users, newUser]);
    }

    setIsModalOpen(false);
    setEditingUser(null);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Page Header with Filters */}
      <div className="border-b border-zinc-700 bg-[#18181b] px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search users, emails, departments, roles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="text-[12px] text-zinc-400 mr-2">Role:</div>
            {["all", "Admin", "Fleet Manager", "Technician", "Viewer"].map((role) => (
              <button
                key={role}
                onClick={() => setFilterRole(role as "all" | "Admin" | "Fleet Manager" | "Technician" | "Viewer")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  filterRole === role
                    ? role === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : role === "Admin"
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                        : role === "Fleet Manager"
                          ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                          : role === "Technician"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-zinc-700 text-zinc-400 border border-zinc-700"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {role === "all" ? "All" : role}
              </button>
            ))}
            <div className="text-[12px] text-zinc-400 ml-3 mr-2">Status:</div>
            {["all", "Active", "Inactive"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status as "all" | "Active" | "Inactive")}
                className={`px-2 py-1 text-[11px] font-medium rounded-md transition-all ${
                  filterStatus === status
                    ? status === "all"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : status === "Active"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-zinc-700 text-zinc-500 border border-zinc-700"
                    : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50 border border-zinc-700"
                }`}
              >
                {status === "all" ? "All" : status}
              </button>
            ))}
            <button
              onClick={handleAddUser}
              className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-md transition-colors text-[13px] font-medium"
            >
              <Plus className="h-4 w-4" />
              Add User
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-20 bg-[#18181b] border-b border-zinc-700">
            <tr className="hover:bg-transparent">
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">User ID</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Name</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Email</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Role</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Department</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Status</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-left h-10 px-2">Last Login</th>
              <th className="text-zinc-300 text-[11px] uppercase tracking-wider font-medium text-right h-10 px-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayUsers.map((user) => (
              <tr
                key={user.id}
                className="border-b border-zinc-800/30 hover:bg-zinc-800/20 transition-colors"
              >
                <td className="font-mono text-[13px] text-zinc-200 font-medium p-2">
                  {user.id}
                </td>
                <td className="text-[13px] text-zinc-300 p-2">{user.name}</td>
                <td className="text-[13px] text-zinc-400 p-2">{user.email}</td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 text-[11px] rounded ${
                    user.role === "Admin" ? "bg-purple-500/10 text-purple-400" :
                    user.role === "Fleet Manager" ? "bg-blue-500/10 text-blue-400" :
                    user.role === "Technician" ? "bg-emerald-500/10 text-emerald-400" :
                    "bg-zinc-700 text-zinc-400"
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="text-[13px] text-zinc-300 p-2">{user.department}</td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 text-[11px] rounded ${
                    user.status === "Active"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-zinc-700 text-zinc-500"
                  }`}>
                    {user.status}
                  </span>
                </td>
                <td className="text-[12px] text-zinc-400 p-2">{user.lastLogin}</td>
                <td className="text-right p-2">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => handleEditUser(user)}
                      className="p-1.5 hover:bg-zinc-700/50 rounded-md transition-colors"
                      title="Edit user"
                    >
                      <Pencil className="h-3.5 w-3.5 text-zinc-400 hover:text-zinc-200" />
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="p-1.5 hover:bg-zinc-700/50 rounded-md transition-colors"
                      title="Delete user"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-zinc-400 hover:text-red-400" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer with Pagination */}
      <div className="border-t border-zinc-700 bg-[#18181b] px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[13px] text-zinc-300">
              {(currentPage - 1) * rowsPerPage + 1}-{Math.min(currentPage * rowsPerPage, filteredUsers.length)} of {filteredUsers.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-zinc-300">Rows:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 focus:outline-none focus:ring-1 focus:ring-purple-500/50"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-md hover:bg-zinc-700/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-4 w-4 text-zinc-300" />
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
                  className={`px-2.5 py-1 text-[13px] font-medium rounded-md transition-colors ${
                    currentPage === pageNum
                      ? "bg-purple-500/20 text-purple-300"
                      : "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-700/50"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-md hover:bg-zinc-700/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="h-4 w-4 text-zinc-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-[#18181b] border border-zinc-700 rounded-lg w-full max-w-md">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-700">
              <h2 className="text-base font-semibold text-zinc-100">
                {editingUser ? "Edit User" : "Add New User"}
              </h2>
              <button
                onClick={handleCancel}
                className="p-1 hover:bg-zinc-700/50 rounded-md transition-colors"
              >
                <X className="h-4 w-4 text-zinc-400" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-[13px] text-zinc-300 mb-1.5">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] text-zinc-300 mb-1.5">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] text-zinc-300 mb-1.5">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as User["role"] })}
                  className="w-full px-3 py-2 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 focus:outline-none focus:ring-1 focus:ring-purple-500/50"
                  required
                >
                  <option value="Viewer">Viewer</option>
                  <option value="Technician">Technician</option>
                  <option value="Fleet Manager">Fleet Manager</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] text-zinc-300 mb-1.5">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] text-zinc-300 mb-1.5">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as User["status"] })}
                  className="w-full px-3 py-2 text-[13px] bg-zinc-900/50 border border-zinc-600 rounded-md text-zinc-200 focus:outline-none focus:ring-1 focus:ring-purple-500/50"
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 text-[13px] text-zinc-300 hover:bg-zinc-700/50 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-[13px] bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-md transition-colors font-medium"
                >
                  {editingUser ? "Update User" : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
