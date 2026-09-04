"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { User, ClassRoom, Student } from "@/types/school";
import { supabase } from "@/lib/supabaseClient";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"teachers" | "classes" | "allocations">("teachers");

  const [teachers, setTeachers] = useState<User[]>([]);
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms & Editing
  const [newTeacherName, setNewTeacherName] = useState("");
  const [newTeacherEmail, setNewTeacherEmail] = useState("");
  const [editingTeacher, setEditingTeacher] = useState<User | null>(null);
  const [isSubmittingTeacher, setIsSubmittingTeacher] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{ email: string; pin: string } | null>(null);

  const [newClassName, setNewClassName] = useState("");
  const [newClassSession, setNewClassSession] = useState("2025/2026");
  const [newClassTerm, setNewClassTerm] = useState("Third Term");
  const [editingClass, setEditingClass] = useState<ClassRoom | null>(null);

  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentRegNo, setNewStudentRegNo] = useState("");
  const [newStudentAge, setNewStudentAge] = useState("");
  const [newStudentSex, setNewStudentSex] = useState("");
  const [selectedStudentClassId, setSelectedStudentClassId] = useState("");
  const [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Password change state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Helper: get current access token
  const getAccessToken = async () => {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token;
  };

  // Helper: call admin API
  const callAdminApi = async (action: string, payload: any) => {
    const token = await getAccessToken();
    const response = await fetch("/api/admin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action, ...payload }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Request failed");
    }
    return response.json();
  };

  const fetchData = async () => {
    setLoading(true);

    const { data: teachersData } = await supabase.from("profiles").select("*").eq("role", "teacher");
    const { data: classesData } = await supabase.from("classes").select("*");
    const { data: studentsData } = await supabase.from("students").select("*");

    if (teachersData) {
      setTeachers(teachersData.map((t) => ({ id: t.id, name: t.name, email: t.email, role: t.role })));
    }
    if (classesData) {
      setClasses(
        classesData.map((c) => ({
          id: c.id,
          name: c.name,
          session: c.session,
          term: c.term,
          assignedTeacherId: c.teacher_id,
          studentIds: [],
        }))
      );
    }
    if (studentsData) {
      setStudents(
        studentsData.map((s) => ({
          id: s.id,
          name: s.name,
          regNo: s.reg_no,
          currentClassId: s.class_id,
          gender: s.gender || "",
          age: s.age || "",
        }))
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sign out handler
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/portal/sign-in/staff");
  };

  // Password change handler
  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({ type: "error", text: "Please fill in all fields." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: "error", text: "New passwords do not match." });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }

    setPasswordLoading(true);
    setPasswordMessage(null);

    // Get current user email for verification
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      setPasswordMessage({ type: "error", text: "Unable to verify user." });
      setPasswordLoading(false);
      return;
    }

    // Step 1: Verify current password
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (signInError) {
      setPasswordMessage({ type: "error", text: "Current password is incorrect." });
      setPasswordLoading(false);
      return;
    }

    // Step 2: Update password
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      setPasswordMessage({ type: "error", text: updateError.message });
    } else {
      setPasswordMessage({ type: "success", text: "Password updated successfully!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setShowPasswordForm(false), 1500);
    }
    setPasswordLoading(false);
  };

  // Teacher Handlers
  const handleCreateOrUpdateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName.trim() || !newTeacherEmail.trim()) return;

    setIsSubmittingTeacher(true);
    setCreatedCredentials(null);

    try {
      if (editingTeacher) {
        await callAdminApi("update-teacher", {
          id: editingTeacher.id,
          name: newTeacherName.trim(),
          email: newTeacherEmail.trim(),
        });
        setTeachers((prev) =>
          prev.map((t) =>
            t.id === editingTeacher.id ? { ...t, name: newTeacherName, email: newTeacherEmail } : t
          )
        );
        setEditingTeacher(null);
        setNewTeacherName("");
        setNewTeacherEmail("");
      } else {
        const result = await callAdminApi("create-teacher", {
          name: newTeacherName.trim(),
          email: newTeacherEmail.trim(),
        });
        setCreatedCredentials({ email: result.email, pin: result.pin });
        await fetchData(); // refresh list
        setNewTeacherName("");
        setNewTeacherEmail("");
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setIsSubmittingTeacher(false);
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (!confirm("Are you sure you want to delete this teacher?")) return;
    try {
      await callAdminApi("delete-teacher", { id });
      setTeachers((prev) => prev.filter((t) => t.id !== id));
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  // Class Handlers
  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    try {
      if (editingClass) {
        await callAdminApi("update-class", {
          id: editingClass.id,
          name: newClassName,
          session: newClassSession,
          term: newClassTerm,
        });
        setClasses((prev) =>
          prev.map((c) =>
            c.id === editingClass.id
              ? { ...c, name: newClassName, session: newClassSession, term: newClassTerm }
              : c
          )
        );
        setEditingClass(null);
        setNewClassName("");
      } else {
        const result = await callAdminApi("create-class", {
          name: newClassName,
          session: newClassSession,
          term: newClassTerm,
        });
        setClasses((prev) => [
          ...prev,
          {
            id: result.class.id,
            name: result.class.name,
            session: result.class.session,
            term: result.class.term,
            assignedTeacherId: null,
            studentIds: [],
          },
        ]);
        setNewClassName("");
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleDeleteClass = async (id: string) => {
    if (!confirm("Deleting this class will unassign all attached students and teachers. Continue?")) return;
    try {
      await callAdminApi("delete-class", { id });
      setClasses((prev) => prev.filter((c) => c.id !== id));
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleAssignTeacherToClass = async (classId: string, teacherId: string) => {
    try {
      await callAdminApi("assign-teacher", { classId, teacherId: teacherId || null });
      setClasses((prev) =>
        prev.map((cls) =>
          cls.id === classId ? { ...cls, assignedTeacherId: teacherId || null } : cls
        )
      );
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  // Student Handlers
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentRegNo.trim()) return;

    try {
      if (editingStudent) {
        await callAdminApi("update-student", {
          id: editingStudent.id,
          name: newStudentName,
          reg_no: newStudentRegNo,
          class_id: selectedStudentClassId || null,
          gender: newStudentSex,
          age: newStudentAge,
        });
        setStudents((prev) =>
          prev.map((s) =>
            s.id === editingStudent.id
              ? {
                  ...s,
                  name: newStudentName,
                  regNo: newStudentRegNo,
                  currentClassId: selectedStudentClassId || null,
                  gender: newStudentSex,
                  age: newStudentAge,
                }
              : s
          )
        );
        setEditingStudent(null);
        setNewStudentName("");
        setNewStudentRegNo("");
        setNewStudentAge("");
        setNewStudentSex("");
        setSelectedStudentClassId("");
      } else {
        const result = await callAdminApi("create-student", {
          name: newStudentName,
          reg_no: newStudentRegNo,
          class_id: selectedStudentClassId || null,
          gender: newStudentSex,
          age: newStudentAge,
        });
        setStudents((prev) => [
          {
            id: result.student.id,
            name: result.student.name,
            regNo: result.student.reg_no,
            currentClassId: result.student.class_id,
            gender: result.student.gender || "",
            age: result.student.age || "",
          },
          ...prev,
        ]);
        setNewStudentName("");
        setNewStudentRegNo("");
        setNewStudentAge("");
        setNewStudentSex("");
        setSelectedStudentClassId("");
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm("Are you sure you want to delete this student record?")) return;
    try {
      await callAdminApi("delete-student", { id });
      setStudents((prev) => prev.filter((s) => s.id !== id));
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const resetStudentForm = () => {
    setEditingStudent(null);
    setNewStudentName("");
    setNewStudentRegNo("");
    setNewStudentAge("");
    setNewStudentSex("");
    setSelectedStudentClassId("");
  };

  const filteredStudents = useMemo(() => {
    return students.filter(
      (s) => s.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) || s.regNo.toLowerCase().includes(studentSearchQuery.toLowerCase())
    );
  }, [students, studentSearchQuery]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-medium">Loading control center...</div>;
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Responsive Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Admin Control Console</h1>
          <p className="text-xs text-slate-500">Live Database CRUD Console</p>
        </div>

        {/* Buttons: Change Password and Sign Out */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowPasswordForm(!showPasswordForm)}
            className="text-xs bg-slate-100 text-slate-700 font-medium px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-200 transition"
          >
            Change Password
          </button>
          <button
            onClick={handleLogout}
            className="text-xs bg-red-50 text-red-600 font-medium px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-100 transition"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Password Change Form */}
      {showPasswordForm && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Enter current password"
              />
            </div>
            <div className="hidden md:block"></div> {/* spacer for grid alignment */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Enter new password"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Confirm new password"
              />
            </div>
          </div>
          {passwordMessage && (
            <p className={`text-sm ${passwordMessage.type === "success" ? "text-green-600" : "text-red-600"}`}>
              {passwordMessage.text}
            </p>
          )}
          <div className="flex gap-2">
            <button
              onClick={handlePasswordChange}
              disabled={passwordLoading}
              className="text-xs bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {passwordLoading ? "Updating..." : "Update Password"}
            </button>
            <button
              onClick={() => setShowPasswordForm(false)}
              className="text-xs bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg hover:bg-slate-300 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Tabs */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold min-w-max">
          <button
            onClick={() => setActiveTab("teachers")}
            className={`px-3 py-2 rounded-lg transition ${activeTab === "teachers" ? "bg-blue-600 text-white shadow" : "text-slate-600"}`}
          >
            Teachers
          </button>
          <button
            onClick={() => setActiveTab("classes")}
            className={`px-3 py-2 rounded-lg transition ${activeTab === "classes" ? "bg-blue-600 text-white shadow" : "text-slate-600"}`}
          >
            Class Rooms
          </button>
          <button
            onClick={() => setActiveTab("allocations")}
            className={`px-3 py-2 rounded-lg transition ${activeTab === "allocations" ? "bg-blue-600 text-white shadow" : "text-slate-600"}`}
          >
            Students
          </button>
        </div>
      </div>

      {/* TAB 1: TEACHER MANAGEMENT */}
      {activeTab === "teachers" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-sm sm:text-base font-bold text-slate-800 mb-3 sm:mb-4">
              {editingTeacher ? "Edit Teacher" : "Register Teacher"}
            </h2>
            <form onSubmit={handleCreateOrUpdateTeacher} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase text-slate-500 mb-1">Email Address</label>
                <input
                  type="email"
                  value={newTeacherEmail}
                  onChange={(e) => setNewTeacherEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={isSubmittingTeacher}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-xl text-sm transition shadow-sm"
                >
                  {editingTeacher ? "Update Record" : "Create Account"}
                </button>
                {editingTeacher && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTeacher(null);
                      setNewTeacherName("");
                      setNewTeacherEmail("");
                    }}
                    className="px-3 py-2.5 bg-slate-100 text-slate-600 text-sm font-semibold rounded-xl"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {createdCredentials && (
              <div className="mt-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1">
                <p className="font-bold text-emerald-800">Teacher Account Created!</p>
                <p className="text-slate-700"><strong>Email:</strong> {createdCredentials.email}</p>
                <p className="text-slate-700"><strong>Passcode:</strong> {createdCredentials.pin}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-sm sm:text-base font-bold text-slate-800 mb-3 sm:mb-4">Teacher Directory</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-100 text-slate-600 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teachers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="p-3 font-medium text-slate-800">{t.name}</td>
                      <td className="p-3 text-slate-600">{t.email}</td>
                      <td className="p-3 space-x-3">
                        <button
                          onClick={() => {
                            setEditingTeacher(t);
                            setNewTeacherName(t.name);
                            setNewTeacherEmail(t.email);
                          }}
                          className="text-xs text-blue-600 font-bold hover:underline"
                        >
                          Edit
                        </button>
                        <button onClick={() => handleDeleteTeacher(t.id)} className="text-xs text-red-600 font-bold hover:underline">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CLASSROOM MANAGEMENT */}
      {activeTab === "classes" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-sm sm:text-base font-bold text-slate-800 mb-3 sm:mb-4">
              {editingClass ? "Edit Class" : "Create Class"}
            </h2>
            <form onSubmit={handleSaveClass} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase text-slate-500 mb-1">Class Name</label>
                <input
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  required
                  placeholder="Primary 4A"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm transition shadow-sm">
                {editingClass ? "Update Class" : "Save Class"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-sm sm:text-base font-bold text-slate-800 mb-3 sm:mb-4">Classes & Assigned Teachers</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {classes.map((cls) => (
                <div key={cls.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-slate-900">{cls.name}</h3>
                      <p className="text-[11px] text-slate-500">{cls.session} | {cls.term}</p>
                    </div>
                    <div className="space-x-2">
                      <button
                        onClick={() => {
                          setEditingClass(cls);
                          setNewClassName(cls.name);
                        }}
                        className="text-xs text-blue-600 font-bold hover:underline"
                      >
                        Edit
                      </button>
                      <button onClick={() => handleDeleteClass(cls.id)} className="text-xs text-red-600 font-bold hover:underline">
                        Delete
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Form Teacher</label>
                    <select
                      value={cls.assignedTeacherId || ""}
                      onChange={(e) => handleAssignTeacherToClass(cls.id, e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 outline-none"
                    >
                      <option value="">-- Unassigned --</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STUDENT DIRECTORY */}
      {activeTab === "allocations" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-sm sm:text-base font-bold text-slate-800 mb-3 sm:mb-4">
              {editingStudent ? "Edit Student" : "Register Student"}
            </h2>
            <form onSubmit={handleSaveStudent} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase text-slate-500 mb-1">Reg Number</label>
                <input
                  type="text"
                  value={newStudentRegNo}
                  onChange={(e) => setNewStudentRegNo(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase text-slate-500 mb-1">Age</label>
                <input
                  type="number"
                  min="0"
                  value={newStudentAge}
                  onChange={(e) => setNewStudentAge(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase text-slate-500 mb-1">Sex</label>
                <select
                  value={newStudentSex}
                  onChange={(e) => setNewStudentSex(e.target.value)}
                  className="w-full text-sm bg-white border border-slate-200 rounded-xl p-2.5 outline-none"
                >
                  <option value="">-- Select --</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase text-slate-500 mb-1">Assigned Class</label>
                <select
                  value={selectedStudentClassId}
                  onChange={(e) => setSelectedStudentClassId(e.target.value)}
                  className="w-full text-sm bg-white border border-slate-200 rounded-xl p-2.5 outline-none"
                >
                  <option value="">-- Unassigned --</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>{cls.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm transition shadow-sm">
                  {editingStudent ? "Update Student" : "Register Student"}
                </button>
                {editingStudent && (
                  <button
                    type="button"
                    onClick={resetStudentForm}
                    className="px-3 py-2.5 bg-slate-100 text-slate-600 text-sm font-semibold rounded-xl"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 sm:mb-4">
              <h2 className="text-sm sm:text-base font-bold text-slate-800">Student Directory</h2>
              <input
                type="text"
                placeholder="Search students..."
                value={studentSearchQuery}
                onChange={(e) => setStudentSearchQuery(e.target.value)}
                className="w-full sm:w-auto px-3 py-1.5 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-100 text-slate-600 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Reg No</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Age</th>
                    <th className="p-3">Sex</th>
                    <th className="p-3">Class</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono text-xs text-slate-600">{s.regNo}</td>
                      <td className="p-3 font-medium text-slate-800">{s.name}</td>
                      <td className="p-3 text-slate-600">{s.age || "—"}</td>
                      <td className="p-3 text-slate-600">{s.gender || "—"}</td>
                      <td className="p-3 text-slate-600">
                        {classes.find((c) => c.id === s.currentClassId)?.name || "Unassigned"}
                      </td>
                      <td className="p-3 space-x-3">
                        <button
                          onClick={() => {
                            setEditingStudent(s);
                            setNewStudentName(s.name);
                            setNewStudentRegNo(s.regNo);
                            setSelectedStudentClassId(s.currentClassId || "");
                            setNewStudentAge(s.age || "");
                            setNewStudentSex(s.gender || "");
                          }}
                          className="text-xs text-blue-600 font-bold hover:underline"
                        >
                          Edit
                        </button>
                        <button onClick={() => handleDeleteStudent(s.id)} className="text-xs text-red-600 font-bold hover:underline">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}