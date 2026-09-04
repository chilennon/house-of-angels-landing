"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import ResultsPage from "./results/page"; 
import { ClassRoom } from "@/types/school";

interface ClassInfo {
  id: string;
  name: string;
  session: string;
  term: string;
}

interface StudentInfo {
  id: string;
  name: string;
  reg_no: string;
  gender?: string;
  age?: string;
  assessment?: any;
}

export default function TeacherDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [teacherName, setTeacherName] = useState("");
  const [assignedClasses, setAssignedClasses] = useState<ClassInfo[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
  const [students, setStudents] = useState<StudentInfo[]>([]);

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

  // Store user email for password verification
  const [userEmail, setUserEmail] = useState("");

  // Active Compiler State
  const [activeCompilerData, setActiveCompilerData] = useState<{
    student: any;
    classRoom: ClassRoom;
  } | null>(null);

  useEffect(() => {
    const fetchTeacherData = async () => {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/sign-in/staff");
        return;
      }

      // Save email for password verification
      setUserEmail(user.email || "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("name")
        .eq("id", user.id)
        .single();

      if (profile) setTeacherName(profile.name);

      const { data: classData } = await supabase
        .from("classes")
        .select("*")
        .eq("teacher_id", user.id);

      if (classData && classData.length > 0) {
        setAssignedClasses(classData);
        setSelectedClass(classData[0]);

        const { data: studentData } = await supabase
          .from("students")
          .select("*")
          .eq("class_id", classData[0].id);

        if (studentData) setStudents(studentData);
      }

      setLoading(false);
    };

    fetchTeacherData();
  }, [router]);

  const handleSelectClass = async (cls: ClassInfo) => {
    setSelectedClass(cls);
    setLoading(true);

    const { data: studentData } = await supabase
      .from("students")
      .select("*")
      .eq("class_id", cls.id);

    if (studentData) setStudents(studentData);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/sign-in/staff");
  };

  const handlePasswordChange = async () => {
    // Basic validation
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

    // Step 1: Verify current password by signing in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: userEmail,
      password: currentPassword,
    });

    if (signInError) {
      setPasswordMessage({
        type: "error",
        text: "Current password is incorrect.",
      });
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
      setPasswordMessage({
        type: "success",
        text: "Password updated successfully!",
      });
      // Clear fields
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setShowPasswordForm(false), 1500);
    }
    setPasswordLoading(false);
  };

  const handleEnterScores = (student: StudentInfo) => {
    if (!selectedClass) return;

    // Standardize student assessment payload
    const formattedStudent = {
      id: student.id,
      reg_no: student.reg_no || student.id,
      name: student.name,
      gender: student.gender || "",
      age: student.age || "",
      assessment: student.assessment || {
        schoolName: "House Of Angels School",
        schoolAddress: "10, Albert Okolo St, Jakande Estate, Lagos, Nigeria",
        schoolEmail: "",
        schoolPhone: "08033848328",
        daysOpened: "",
        daysPresent: "",
        daysAbsent: "",
        subjects: Array.from({ length: 8 }, (_, i) => ({
          id: i,
          sub: "",
          ca: "",
          exam: "",
          sa: "",
        })),
        affective: {},
        psychomotor: {},
        teacherName: teacherName || "",
        headTeacherName: "",
        teacherRemark: "",
        headRemark: "",
        nextTerm: "",
        promotion: "",
        classAvg: "",
        status: "not_started",
      },
    };

    const formattedClassRoom: ClassRoom = {
      id: selectedClass.id,
      name: selectedClass.name,
      session: selectedClass.session,
      term: selectedClass.term,
      assignedTeacherId: null,
      studentIds: students.map((s) => s.id),
    };

    setActiveCompilerData({
      student: formattedStudent,
      classRoom: formattedClassRoom,
    });
  };

  const handleSaveToSupabase = async (
    updatedStudent: any,
    status: "draft" | "completed",
  ) => {
    const targetId = updatedStudent?.id || activeCompilerData?.student?.id;
    if (!targetId) return;

    const updatedAssessment = {
      ...(updatedStudent?.assessment || {}),
      status,
    };

    const { data, error } = await supabase
      .from("students")
      .update({
        name: updatedStudent.name,
        gender: updatedStudent.gender || null,
        age: updatedStudent.age || null,
        assessment: updatedAssessment,
      })
      .eq("id", targetId)
      .select("*")
      .single();

    if (error) {
      console.error("Failed to save student result:", error);
      return;
    }

    const savedStudent = data || {
      ...updatedStudent,
      assessment: updatedAssessment,
    };

    setStudents((prev) =>
      prev.map((s) => (s.id === targetId ? { ...s, ...savedStudent } : s)),
    );

    setActiveCompilerData((prev) =>
      prev
        ? {
            ...prev,
            student: {
              ...prev.student,
              ...savedStudent,
              assessment: updatedAssessment,
            },
          }
        : prev,
    );
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500 font-medium">
        Loading teacher workspace...
      </div>
    );
  }

  // Active Results Compiler View
  if (activeCompilerData) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 md:p-6">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm print:hidden">
            <button
              onClick={() => setActiveCompilerData(null)}
              className="text-xs bg-slate-800 text-white font-semibold px-4 py-2 rounded-lg hover:bg-slate-700 transition"
            >
              ← Back to Dashboard
            </button>
            <div className="text-right">
              <p className="text-xs text-slate-500">Currently Editing</p>
              <p className="text-sm font-bold text-slate-800">
                {activeCompilerData.student.name} (
                {activeCompilerData.student.reg_no})
              </p>
            </div>
          </div>

          <ResultsPage
            initialStudent={activeCompilerData.student}
            initialClass={activeCompilerData.classRoom}
            onSaveDraft={(updatedStudent: any) =>
              handleSaveToSupabase(updatedStudent, "draft")
            }
            onComplete={(updatedStudent: any) =>
              handleSaveToSupabase(updatedStudent, "completed")
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <header className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-blue-600">
              House Of Angels School
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome, {teacherName || "Teacher"}
            </h1>
          </div>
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Current Password
                </label>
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Confirm New Password
                </label>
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
              <p
                className={`text-sm ${
                  passwordMessage.type === "success"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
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

        {/* Assigned Classes */}
        {assignedClasses.length > 0 ? (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-sm font-bold text-slate-700 uppercase mb-3">
                Your Assigned Classes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {assignedClasses.map((cls) => (
                  <button
                    key={cls.id}
                    onClick={() => handleSelectClass(cls)}
                    className={`p-4 rounded-xl text-left border transition ${
                      selectedClass?.id === cls.id
                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-500/20"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <h3 className="font-bold text-slate-900">{cls.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Session: {cls.session} | {cls.term}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Roster Table */}
            {selectedClass && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-4">
                  {selectedClass.name} — Student Roster ({students.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-slate-100 text-slate-600 uppercase text-[10px]">
                      <tr>
                        <th className="p-3 border-b">Reg No</th>
                        <th className="p-3 border-b">Student Name</th>
                        <th className="p-3 border-b">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students.length > 0 ? (
                        students.map((student) => (
                          <tr key={student.id} className="hover:bg-slate-50">
                            <td className="p-3 font-mono text-xs text-slate-600">
                              {student.reg_no}
                            </td>
                            <td className="p-3 font-medium text-slate-800">
                              {student.name}
                            </td>
                            <td className="p-3">
                              <button
                                type="button"
                                onClick={() => handleEnterScores(student)}
                                className="text-xs bg-blue-50 text-blue-600 font-semibold px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100 transition cursor-pointer"
                              >
                                {student.assessment?.status &&
                                student.assessment.status !== "not_started"
                                  ? "Edit Scores"
                                  : "Enter Scores"}
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={3}
                            className="p-4 text-center text-slate-500 text-xs"
                          >
                            No students registered in this class.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl text-amber-800 text-center">
            <p className="font-bold">No Allocated Classes Found</p>
          </div>
        )}
      </div>
    </div>
  );
}