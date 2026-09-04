"use client";

import React, { useState, useCallback, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./SchoolResult.css";

// ── TYPES & INTERFACES ──
interface UserOptions {
  startY?: number;
  head?: Array<Array<string>>;
  body?: Array<Array<string | number>>;
  margin?: { left?: number; right?: number };
  styles?: Record<string, unknown>;
  headStyles?: Record<string, unknown>;
  columnStyles?: Record<string, Record<string, unknown>>;
  alternateRowStyles?: Record<string, unknown>;
  didParseCell?: (data: any) => void;
}

interface CustomJsPDF extends jsPDF {
  autoTable: (options: UserOptions) => CustomJsPDF;
  lastAutoTable: {
    finalY: number;
  };
}

export interface Subject {
  id: number;
  sub: string;
  ca: string;
  exam: string;
  sa: string;
}

export interface ProcessedSubject {
  subject: string;
  ca: number | string;
  exam: number | string;
  tt: number | string;
  sessAvg: number | string;
  g: string;
  remark: string;
}

export interface AffectiveDomain {
  [key: string]: string;
}

export interface PsychomotorSkills {
  [key: string]: string;
}

export interface ToastState {
  message: string;
  type: "success" | "error" | "";
  show: boolean;
}

export interface GradeResult {
  g: string;
  remark: string;
}

export interface Summary {
  count: number;
  termAvg: string;
  finalAvg: string;
  highest: number | string;
  lowest: number | string;
  finalGrade: string;
}

export interface StudentAssessment {
  schoolName: string;
  schoolAddress: string;
  schoolEmail: string;
  schoolPhone: string;
  daysOpened: string;
  daysPresent: string;
  daysAbsent: string;
  subjects: Subject[];
  affective: AffectiveDomain;
  psychomotor: PsychomotorSkills;
  teacherName: string;
  headTeacherName: string;
  teacherRemark: string;
  headRemark: string;
  nextTerm: string;
  promotion: string;
  classAvg: string;
  status: "not_started" | "draft" | "completed";
}

export interface Student {
  id: string;
  name: string;
  gender: "Male" | "Female" | "";
  age: string;
  assessment: StudentAssessment;
}

export interface ClassRoom {
  id: string;
  name: string;
  session: string;
  term: string;
  students: Student[];
}

export interface ResultsPageProps {
  initialStudent: {
    id: string;
    name: string;
    reg_no?: string;
    gender?: string;
    age?: string;
    assessment?: Partial<StudentAssessment> | null;
  };
  initialClass: {
    id: string;
    name: string;
    session: string;
    term: string;
    students?: Student[];
    studentIds?: string[];
  };
  onSaveDraft?: (updatedStudent: any) => void | Promise<void>;
  onComplete?: (updatedStudent: any) => void | Promise<void>;
}

export default function ResultsPage({
  initialStudent,
  initialClass,
  onSaveDraft,
  onComplete,
}: ResultsPageProps) {
  const [schoolName, setSchoolName] = useState("");
  const [schoolAddress, setSchoolAddress] = useState("");
  const [schoolEmail, setSchoolEmail] = useState("");
  const [schoolPhone, setSchoolPhone] = useState("");
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [sex, setSex] = useState("");
  const [age, setAge] = useState("");
  const [className, setClassName] = useState("");
  const [session, setSession] = useState("");
  const [term, setTerm] = useState("");
  const [classAvg, setClassAvg] = useState("");

  const [daysOpened, setDaysOpened] = useState("");
  const [daysPresent, setDaysPresent] = useState("");
  const [daysAbsent, setDaysAbsent] = useState("");

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [nextSubjectId, setNextSubjectId] = useState(0);

  const [affective, setAffective] = useState<AffectiveDomain>({});
  const [psychomotor, setPsychomotor] = useState<PsychomotorSkills>({});

  const [teacherName, setTeacherName] = useState("");
  const [headTeacherName, setHeadTeacherName] = useState("");
  const [teacherRemark, setTeacherRemark] = useState("");
  const [headRemark, setHeadRemark] = useState("");
  const [nextTerm, setNextTerm] = useState("");
  const [promotion, setPromotion] = useState("");

  const [toast, setToast] = useState<ToastState>({
    message: "",
    type: "",
    show: false,
  });

  // Hydrate from props
  useEffect(() => {
    if (!initialStudent || !initialClass) return;

    setStudentName(initialStudent.name || "");
    setStudentId(initialStudent.reg_no || initialStudent.id || "");
    setSex(initialStudent.gender || "");
    setAge(initialStudent.age || "");
    setClassName(initialClass.name || "");
    setSession(initialClass.session || "");
    setTerm(initialClass.term || "");

    const asm = initialStudent.assessment || {};
    setSchoolName(asm.schoolName || "House Of Angels School");
    setSchoolAddress(
      asm.schoolAddress || "10, Albert Okolo St, Jakande Estate, Lagos",
    );
    setSchoolEmail(asm.schoolEmail || "");
    setSchoolPhone(asm.schoolPhone || "08033848328");
    setClassAvg(asm.classAvg || "");
    setDaysOpened(asm.daysOpened || "");
    setDaysPresent(asm.daysPresent || "");
    setDaysAbsent(asm.daysAbsent || "");

    const subs =
      asm.subjects && asm.subjects.length > 0
        ? asm.subjects
        : Array.from({ length: 8 }, (_, i) => ({
            id: i,
            sub: "",
            ca: "",
            exam: "",
            sa: "",
          }));
    setSubjects(subs);
    setNextSubjectId(Math.max(...subs.map((s) => s.id), 0) + 1);

    setAffective(
      asm.affective || {
        a0: "",
        a1: "",
        a2: "",
        a3: "",
        a4: "",
        a5: "",
        a6: "",
        a7: "",
        a8: "",
        a9: "",
      },
    );
    setPsychomotor(
      asm.psychomotor || {
        p0: "",
        p1: "",
        p2: "",
        p3: "",
        p4: "",
        p5: "",
      },
    );

    setTeacherName(asm.teacherName || "");
    setHeadTeacherName(asm.headTeacherName || "");
    setTeacherRemark(asm.teacherRemark || "");
    setHeadRemark(asm.headRemark || "");
    setNextTerm(asm.nextTerm || "");
    setPromotion(asm.promotion || "");
  }, [initialStudent, initialClass]);

  // Save draft / complete
  const handleSaveDraft = (markCompleted = false) => {
    if (!initialStudent || !initialClass) return;

    const updatedAssessment: StudentAssessment = {
      schoolName,
      schoolAddress,
      schoolEmail,
      schoolPhone,
      daysOpened,
      daysPresent,
      daysAbsent,
      subjects,
      affective,
      psychomotor,
      teacherName,
      headTeacherName,
      teacherRemark,
      headRemark,
      nextTerm,
      promotion,
      classAvg,
      status: markCompleted ? "completed" : "draft",
    };

    const updatedStudent = {
      ...initialStudent,
      id: initialStudent.id,
      reg_no: initialStudent.reg_no || studentId || initialStudent.id,
      name: studentName,
      gender: sex,
      age,
      assessment: updatedAssessment,
    };

    if (markCompleted) {
      onComplete?.(updatedStudent);
    } else {
      onSaveDraft?.(updatedStudent);
    }

    showToast(
      markCompleted
        ? "Result saved & finalized!"
        : "Draft progress saved successfully!",
      "success",
    );
  };

  // Grade calculator
  const grade = (score: number | null): GradeResult => {
    if (score === null || isNaN(score)) return { g: "—", remark: "—" };
    if (score >= 70) return { g: "A", remark: "Excellent" };
    if (score >= 60) return { g: "B", remark: "Very Good" };
    if (score >= 50) return { g: "C", remark: "Credit" };
    if (score >= 40) return { g: "D", remark: "Pass" };
    return { g: "F", remark: "Fail" };
  };

  // Subject handlers
  const addRow = useCallback(
    (sub = "", ca = "", exam = "", sa = "") => {
      setSubjects((prev) => [
        ...prev,
        { id: nextSubjectId, sub, ca, exam, sa },
      ]);
      setNextSubjectId((prevId) => prevId + 1);
    },
    [nextSubjectId],
  );

  const addBulkRows = useCallback((n: number) => {
    setSubjects((prev) => {
      const startId =
        prev.length > 0 ? Math.max(...prev.map((s) => s.id)) + 1 : 0;
      const newRows: Subject[] = Array.from({ length: n }, (_, i) => ({
        id: startId + i,
        sub: "",
        ca: "",
        exam: "",
        sa: "",
      }));
      return [...prev, ...newRows];
    });
    setNextSubjectId((prev) => prev + n);
  }, []);

  const removeRow = useCallback((id: number) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const updateSubject = useCallback(
    (id: number, field: keyof Omit<Subject, "id">, value: string) => {
      setSubjects((prev) =>
        prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
      );
    },
    [],
  );

  const calcAbsent = useCallback(() => {
    const o = parseFloat(daysOpened) || 0;
    const p = parseFloat(daysPresent) || 0;
    setDaysAbsent(Math.max(0, o - p).toString());
  }, [daysOpened, daysPresent]);

  useEffect(() => {
    calcAbsent();
  }, [daysOpened, daysPresent, calcAbsent]);

  // Calculations
  const collectSubjects = (customSubjects?: Subject[]): ProcessedSubject[] => {
    const targetSubjects = customSubjects || subjects;
    return targetSubjects
      .map((s) => {
        const ca = s.ca !== "" ? parseFloat(s.ca) : null;
        const ex = s.exam !== "" ? parseFloat(s.exam) : null;
        const sa = s.sa !== "" ? parseFloat(s.sa) : null;

        if (!s.sub && ca === null && ex === null) return null;

        const tt = ca !== null || ex !== null ? (ca || 0) + (ex || 0) : null;
        const { g, remark } = tt !== null ? grade(tt) : { g: "—", remark: "—" };

        return {
          subject: s.sub || "(Unnamed)",
          ca: ca !== null ? ca : "—",
          exam: ex !== null ? ex : "—",
          tt: tt !== null ? tt : "—",
          sessAvg: sa !== null ? sa : "—",
          g,
          remark,
        };
      })
      .filter((item): item is ProcessedSubject => item !== null);
  };

  const calculateSummary = (customSubjects?: Subject[]): Summary => {
    const subjectsData = collectSubjects(customSubjects);
    const tts = subjectsData
      .map((s) => s.tt)
      .filter((tt): tt is number => typeof tt === "number");
    const sas = subjectsData
      .map((s) => s.sessAvg)
      .filter((sa): sa is number => typeof sa === "number");

    const n = tts.length;
    if (n === 0) {
      return {
        count: 0,
        termAvg: "—",
        finalAvg: "—",
        highest: "—",
        lowest: "—",
        finalGrade: "—",
      };
    }

    const termAvg = tts.reduce((a, b) => a + b, 0) / n;
    const finalAvg = sas.length
      ? sas.reduce((a, b) => a + b, 0) / sas.length
      : termAvg;
    const { g: finalGrade } = grade(finalAvg);

    return {
      count: n,
      termAvg: termAvg.toFixed(1) + "%",
      finalAvg: finalAvg.toFixed(1) + "%",
      highest: Math.max(...tts),
      lowest: Math.min(...tts),
      finalGrade,
    };
  };

  const clearAll = () => {
    if (!window.confirm("Clear all data and start fresh for this student?"))
      return;
    setSchoolName("");
    setSchoolAddress("");
    setSchoolEmail("");
    setSchoolPhone("");
    setStudentName(initialStudent.name || "");
    setStudentId(initialStudent.reg_no || initialStudent.id || "");
    setSex(initialStudent.gender || "");
    setAge(initialStudent.age || "");
    setClassName(initialClass.name || "");
    setSession(initialClass.session || "");
    setTerm(initialClass.term || "");
    setClassAvg("");
    setDaysOpened("");
    setDaysPresent("");
    setDaysAbsent("");
    setSubjects(
      Array.from({ length: 8 }, (_, i) => ({
        id: i,
        sub: "",
        ca: "",
        exam: "",
        sa: "",
      })),
    );
    setNextSubjectId(8);
    setAffective({
      a0: "",
      a1: "",
      a2: "",
      a3: "",
      a4: "",
      a5: "",
      a6: "",
      a7: "",
      a8: "",
      a9: "",
    });
    setPsychomotor({ p0: "", p1: "", p2: "", p3: "", p4: "", p5: "" });
    setTeacherName("");
    setHeadTeacherName("");
    setTeacherRemark("");
    setHeadRemark("");
    setNextTerm("");
    setPromotion("");
    showToast("Cleared compiler inputs.", "success");
  };

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ message: msg, type, show: true });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3500);
  };

  // ── PDF GENERATION ──
  const exportPDF = () => {
    const subjectsData = collectSubjects();

    if (!studentName) {
      showToast("Please enter the student name.", "error");
      return;
    }
    if (subjectsData.length === 0) {
      showToast("Please add at least one subject with scores.", "error");
      return;
    }

    const tts = subjectsData
      .map((s) => s.tt)
      .filter((tt): tt is number => typeof tt === "number");
    const sas = subjectsData
      .map((s) => s.sessAvg)
      .filter((sa): sa is number => typeof sa === "number");

    const termAvg = tts.length
      ? tts.reduce((a, b) => a + b, 0) / tts.length
      : 0;
    const finalAvg = sas.length
      ? sas.reduce((a, b) => a + b, 0) / sas.length
      : termAvg;
    const { g: finalGrade } = grade(finalAvg);

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    }) as CustomJsPDF;
    const W = 210,
      PL = 12,
      PR = 12,
      CW = W - PL - PR;

    // Header Rule & School Info
    doc.setFillColor(26, 79, 160);
    doc.rect(0, 0, W, 2, "F");

    doc.setFont("helvetica", "bold").setFontSize(17).setTextColor(15, 17, 23);
    doc.text(schoolName || "School Name", W / 2, 15, { align: "center" });

    doc
      .setFont("helvetica", "normal")
      .setFontSize(8.5)
      .setTextColor(80, 70, 60);
    const contactParts = [
      schoolAddress,
      schoolEmail ? ":" + schoolEmail : null,
      schoolPhone,
    ].filter(Boolean);
    doc.text(contactParts.join("   "), W / 2, 22, { align: "center" });

    // Banner
    doc.setFillColor(26, 79, 160).rect(PL, 27, CW, 8.5, "F");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(10)
      .setTextColor(255, 255, 255);
    const banner = [session, (term || "TERM REPORT").toUpperCase()]
      .filter(Boolean)
      .join(" – ");
    doc.text(banner, W / 2, 33, { align: "center" });

    // Student Info Card
    let y = 40;
    doc.setFillColor(248, 246, 240);
    doc.rect(PL, y, CW, 30, "F");
    doc.setDrawColor(212, 207, 195);
    doc.setLineWidth(0.3);
    doc.rect(PL, y, CW, 30, "S");

    const L = [
      ["NAME OF PUPIL:", studentName],
      ["SEX:", sex || "—"],
      ["AGE:", age || "—"],
      ["STUDENT ID:", studentId || "—"],
      ["CLASS:", className || "—"],
    ];
    const R: [string, string | number][] = [
      ["TERM AVG SCORE:", termAvg.toFixed(1) + " %"],
      ["FINAL GRADE:", finalGrade],
      ["FINAL AVG SCORE:", finalAvg.toFixed(1) + " %"],
      ["NO. OF SUBJECT:", subjectsData.length],
      ["CLASS AVG SCORE:", classAvg ? classAvg + "%" : "—"],
    ];

    L.forEach((r, i) => {
      doc
        .setFont("helvetica", "bold")
        .setFontSize(7.8)
        .setTextColor(80, 70, 60);
      doc.text(r[0], PL + 3, y + 6.5 + i * 5.2);
      doc
        .setFont("helvetica", "normal")
        .setFontSize(8.5)
        .setTextColor(15, 17, 23);
      doc.text(String(r[1]), PL + 36, y + 6.5 + i * 5.2);
    });

    R.forEach((r, i) => {
      doc
        .setFont("helvetica", "bold")
        .setFontSize(7.8)
        .setTextColor(80, 70, 60);
      doc.text(r[0], PL + CW / 2 + 2, y + 6.5 + i * 5.2);
      doc
        .setFont("helvetica", "normal")
        .setFontSize(8.5)
        .setTextColor(15, 17, 23);
      doc.text(String(r[1]), PL + CW / 2 + 38, y + 6.5 + i * 5.2);
    });

    // Cognitive Domain Table
    y += 34;
    doc.setFillColor(26, 79, 160).rect(PL, y, CW, 7, "F");
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(255, 255, 255);
    doc.text("COGNITIVE DOMAIN", W / 2, y + 4.8, { align: "center" });
    y += 7;

    autoTable(doc, {
      startY: y,
      head: [
        [
          "SUBJECT",
          "CA",
          "EXAM",
          "TERM TOTAL",
          "SESSION\nAVERAGE",
          "GRADE",
          "REMARKS",
        ],
      ],
      body: subjectsData.map((s) => [
        s.subject,
        s.ca,
        s.exam,
        s.tt,
        s.sessAvg,
        s.g,
        s.remark,
      ]),
      margin: { left: PL, right: PR },
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: 3.5,
        textColor: [15, 17, 23],
      },
      headStyles: {
        fillColor: [240, 237, 229],
        textColor: [15, 17, 23],
        fontStyle: "bold",
        fontSize: 7.5,
        halign: "center",
        valign: "middle",
      },
      columnStyles: {
        0: { cellWidth: 38, halign: "left" },
        1: { cellWidth: 14, halign: "center" },
        2: { cellWidth: 14, halign: "center" },
        3: { cellWidth: 18, halign: "center" },
        4: { cellWidth: 22, halign: "center" },
        5: { cellWidth: 14, halign: "center" },
        6: { halign: "center" },
      },
      alternateRowStyles: { fillColor: [249, 247, 242] },
      didParseCell: function (d: any) {
        if (d.section === "body" && d.column.index === 5) {
          const g = d.cell.raw;
          if (g === "A") {
            d.cell.styles.textColor = [42, 122, 75];
            d.cell.styles.fontStyle = "bold";
          } else if (g === "B") {
            d.cell.styles.textColor = [26, 79, 160];
            d.cell.styles.fontStyle = "bold";
          } else if (g === "C") {
            d.cell.styles.textColor = [154, 98, 0];
          } else if (g === "D") {
            d.cell.styles.textColor = [192, 57, 43];
          } else if (g === "F") {
            d.cell.styles.textColor = [139, 26, 26];
            d.cell.styles.fontStyle = "bold";
          }
        }
        if (d.section === "body" && d.column.index === 6) {
          const r = d.cell.raw;
          if (r === "Excellent") {
            d.cell.styles.textColor = [42, 122, 75];
          } else if (r === "Very Good" || r === "Credit") {
            d.cell.styles.textColor = [26, 79, 160];
          } else if (r === "Fail") {
            d.cell.styles.textColor = [192, 57, 43];
          }
        }
      },
    });

    y = doc.lastAutoTable.finalY;

    // Attendance Row
    const third = CW / 3;
    doc.setFillColor(26, 79, 160).rect(PL, y, third, 7, "F");
    doc.setFillColor(42, 122, 75).rect(PL + third, y, third, 7, "F");
    doc.setFillColor(192, 57, 43).rect(PL + 2 * third, y, third, 7, "F");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(7.5)
      .setTextColor(255, 255, 255);
    doc.text(
      "NO OF DAYS SCHOOL OPENED: " + (daysOpened || "—"),
      PL + third / 2,
      y + 4.8,
      { align: "center" },
    );
    doc.text(
      "NO OF DAYS PRESENT: " + (daysPresent || "—"),
      PL + third + third / 2,
      y + 4.8,
      { align: "center" },
    );
    doc.text(
      "NO OF DAYS ABSENT: " + (daysAbsent || "—"),
      PL + 2 * third + third / 2,
      y + 4.8,
      { align: "center" },
    );
    y += 10;

    if (y > 185) {
      doc.addPage();
      y = 14;
    }

    // Affective + Psychomotor + Grading Key
    const affRows = [
      ["Punctuality", affective.a0],
      ["Perseverance", affective.a1],
      ["Neatness", affective.a2],
      ["Honesty", affective.a3],
      ["Attentiveness", affective.a4],
      ["Politeness", affective.a5],
      ["Leadership", affective.a6],
      ["Relationship with students", affective.a7],
      ["Emotional stability", affective.a8],
      ["Health", affective.a9],
    ];

    const psyRows = [
      ["Handing of tools", psychomotor.p0],
      ["Sports and games", psychomotor.p1],
      ["Musical skills", psychomotor.p2],
      ["Drawing painting", psychomotor.p3],
      ["Verbal fluency", psychomotor.p4],
      ["Writing", psychomotor.p5],
    ];

    const aW = CW * 0.34,
      pW = CW * 0.27,
      kW = CW - aW - pW - 4;
    const rH = 6.0;

    doc.setFillColor(26, 79, 160).rect(PL, y, aW, 7, "F");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(7.5)
      .setTextColor(255, 255, 255);
    doc.text("AFFECTIVE DOMAIN", PL + aW / 2, y + 4.8, { align: "center" });

    doc.setFillColor(26, 79, 160).rect(PL + aW + 2, y, pW, 7, "F");
    doc.text("PSYCHOMOTOR SKILLS", PL + aW + 2 + pW / 2, y + 4.8, {
      align: "center",
    });

    doc.setFillColor(26, 79, 160).rect(PL + aW + pW + 4, y, kW, 7, "F");
    doc.text("KEY TO SUBJECT GRADING", PL + aW + pW + 4 + kW / 2, y + 4.8, {
      align: "center",
    });
    y += 7;

    affRows.forEach((row, i) => {
      const ry = y + i * rH;
      if (i % 2 === 0) {
        doc.setFillColor(249, 247, 242);
        doc.rect(PL, ry, aW, rH, "F");
      }
      doc
        .setDrawColor(220, 215, 205)
        .setLineWidth(0.2)
        .rect(PL, ry, aW, rH, "S");
      doc
        .setFont("helvetica", "normal")
        .setFontSize(7.8)
        .setTextColor(15, 17, 23);
      doc.text(row[0], PL + 2, ry + 4.1);
      if (row[1]) {
        doc.setFont("helvetica", "bold");
        doc.text(row[1], PL + aW - 3, ry + 4.1, { align: "right" });
      }
    });

    psyRows.forEach((row, i) => {
      const ry = y + i * rH;
      if (i % 2 === 0) {
        doc.setFillColor(249, 247, 242);
        doc.rect(PL + aW + 2, ry, pW, rH, "F");
      }
      doc
        .setDrawColor(220, 215, 205)
        .setLineWidth(0.2)
        .rect(PL + aW + 2, ry, pW, rH, "S");
      doc
        .setFont("helvetica", "normal")
        .setFontSize(7.8)
        .setTextColor(15, 17, 23);
      doc.text(row[0], PL + aW + 4, ry + 4.1);
      if (row[1]) {
        doc.setFont("helvetica", "bold");
        doc.text(row[1], PL + aW + 2 + pW - 3, ry + 4.1, { align: "right" });
      }
    });

    const kX = PL + aW + pW + 4;
    const kRows = [
      ["70-100", "Excellent", "A"],
      ["60-69", "Good", "B"],
      ["50-59", "Credit", "C"],
      ["40-49", "Pass", "D"],
      ["30-39", "Fail", "F"],
    ];

    kRows.forEach((row, i) => {
      const ry = y + i * rH;
      if (i % 2 === 0) {
        doc.setFillColor(249, 247, 242);
        doc.rect(kX, ry, kW, rH, "F");
      }
      doc
        .setDrawColor(220, 215, 205)
        .setLineWidth(0.2)
        .rect(kX, ry, kW, rH, "S");
      doc
        .setFont("helvetica", "normal")
        .setFontSize(7.8)
        .setTextColor(15, 17, 23);
      doc.text(row[0], kX + 2, ry + 4.1);
      doc.text(row[1], kX + 14, ry + 4.1);
      const gc =
        row[2] === "A"
          ? [42, 122, 75]
          : row[2] === "B"
            ? [26, 79, 160]
            : row[2] === "C"
              ? [154, 98, 0]
              : row[2] === "D"
                ? [180, 80, 30]
                : [192, 57, 43];
      doc.setFont("helvetica", "bold").setTextColor(gc[0], gc[1], gc[2]);
      doc.text(row[2], kX + kW - 3, ry + 4.1, { align: "right" });
    });

    const psyBottom = y + psyRows.length * rH;
    const kAffW = pW + kW + 2;
    doc
      .setFillColor(240, 237, 229)
      .setDrawColor(220, 215, 205)
      .setLineWidth(0.2);
    doc.rect(PL + aW + 2, psyBottom, kAffW, 6, "FD");
    doc.setFont("helvetica", "bold").setFontSize(7).setTextColor(15, 17, 23);
    doc.text(
      "KEY TO AFFECTIVE DOMAIN & PSYCHOMOTOR",
      PL + aW + 2 + kAffW / 2,
      psyBottom + 4,
      { align: "center" },
    );

    const keyScale = [
      "5- Excellent",
      "4- Very good",
      "3- Good",
      "2- Average",
      "1- Below average",
    ];
    let ky = psyBottom + 6;
    const half = Math.ceil(keyScale.length / 2);
    keyScale.forEach((txt, i) => {
      const col = i < half ? PL + aW + 4 : PL + aW + 2 + kAffW / 2 + 2;
      const row = i < half ? i : i - half;
      doc
        .setFont("helvetica", "normal")
        .setFontSize(7.5)
        .setTextColor(15, 17, 23);
      doc.text(txt, col, ky + row * 5.2);
    });

    y = Math.max(y + affRows.length * rH, ky + half * 5.2) + 8;
    if (y > 252) {
      doc.addPage();
      y = 14;
    }

    // Remarks
    doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(15, 17, 23);
    doc.text("CLASS TEACHER'S REMARK:", PL, y);
    y += 7;

    if (teacherRemark) {
      const lines = doc.splitTextToSize(teacherRemark, CW);
      doc.setFont("helvetica", "normal").setFontSize(9).text(lines, PL, y);
      y += lines.length * 5.3 + 7;
    } else {
      doc
        .setFont("helvetica", "italic")
        .setFontSize(8.5)
        .setTextColor(160, 150, 140);
      doc.text("No remark entered.", PL + 2, y);
      y += 9;
    }

    if (y > 258) {
      doc.addPage();
      y = 14;
    }

    doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(15, 17, 23);
    doc.text("HEAD TEACHER'S COMMENT:", PL, y);
    y += 7;

    if (headRemark) {
      const lines = doc.splitTextToSize(headRemark, CW);
      doc
        .setFont("helvetica", "normal")
        .setFontSize(9)
        .setTextColor(15, 17, 23);
      doc.text(lines, PL, y);
      y += lines.length * 5.3 + 7;
    } else {
      doc
        .setFont("helvetica", "italic")
        .setFontSize(8.5)
        .setTextColor(160, 150, 140);
      doc.text("No comment entered.", PL + 2, y);
      y += 9;
    }

    if (promotion) {
      doc
        .setFont("helvetica", "bold")
        .setFontSize(8.5)
        .setTextColor(26, 79, 160);
      doc.text("PROMOTION STATUS: " + promotion, PL, y);
      y += 8;
    }

    if (nextTerm) {
      if (y > 270) {
        doc.addPage();
        y = 14;
      }
      doc.setFillColor(26, 79, 160).rect(PL, y, CW, 8, "F");
      doc
        .setFont("helvetica", "bold")
        .setFontSize(9)
        .setTextColor(255, 255, 255);
      doc.text("NEXT TERM BEGINS: " + nextTerm, W / 2, y + 5.5, {
        align: "center",
      });
      y += 11;
    }

    // Signatures
    if (y < 260) {
      y = 260;
    }
    doc.setDrawColor(180, 175, 165).setLineWidth(0.5);
    doc.line(PL, y, PL + 55, y);
    doc.line(W - PR - 55, y, W - PR, y);
    doc
      .setFont("helvetica", "normal")
      .setFontSize(7.5)
      .setTextColor(130, 120, 110);
    doc.text(
      teacherName
        ? teacherName + " (Class Teacher)"
        : "Class Teacher's Signature",
      PL,
      y + 5,
    );
    doc.text(
      headTeacherName
        ? headTeacherName + " (Head Teacher)"
        : "Head Teacher's Signature",
      W - PR - 55,
      y + 5,
    );

    // Footer
    doc
      .setFont("helvetica", "normal")
      .setFontSize(7)
      .setTextColor(190, 185, 175);
    doc.text(
      "Phocus Technologies · " +
        new Date().toLocaleDateString("en-NG", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
      W / 2,
      292,
      { align: "center" },
    );

    const fname = `${(studentName || "Student").replace(/\s+/g, "_")}_${(term || "Report").replace(/\s+/g, "_")}${session ? "_" + session : ""}.pdf`;
    doc.save(fname);
    showToast("✅ PDF exported successfully!", "success");
  };

  const summary = calculateSummary();

  return (
    <div className="school-result">
      <header>
        <div className="logo">🎓</div>
        <div>
          <h1>Result Compiler</h1>
          <p>Editing: {studentName}</p>
        </div>
      </header>

      <div className="container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <h2>Assessment Compiler</h2>
          <div>
            <button
              className="btn btn-ghost"
              onClick={() => handleSaveDraft(false)}
            >
              💾 Save Draft Progress
            </button>{" "}
            <button className="btn btn-gold" onClick={exportPDF}>
              ⬇ Export Full PDF Report
            </button>
          </div>
        </div>

        {/* STEP 1 */}
        <div className="step-label">Step 1 — School & Student Details</div>
        <div className="card">
          <div className="card-title">
            <span className="ic">🏫</span>School & Student Information
          </div>
          <div className="form-grid">
            <div className="field full">
              <label>School Name</label>
              <input
                type="text"
                placeholder="e.g. Smart Start Private School"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
              />
            </div>
            <div className="field full">
              <label>School Address</label>
              <input
                type="text"
                placeholder="e.g. 20 Gbenga Olatunji Street, Bucknor Lagos"
                value={schoolAddress}
                onChange={(e) => setSchoolAddress(e.target.value)}
              />
            </div>
            <div className="field">
              <label>School Email</label>
              <input
                type="text"
                placeholder="school@example.com"
                value={schoolEmail}
                onChange={(e) => setSchoolEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label>School Phone</label>
              <input
                type="text"
                placeholder="e.g. 09012293099"
                value={schoolPhone}
                onChange={(e) => setSchoolPhone(e.target.value)}
              />
            </div>
          </div>

          <br />

          <div className="form-grid">
            <div className="field">
              <label>Student Full Name</label>
              <input
                type="text"
                placeholder="e.g. Giovanni Onwuneme"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Student ID</label>
              <input
                type="text"
                placeholder="e.g. SSL1799"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Sex</label>
              <select value={sex} onChange={(e) => setSex(e.target.value)}>
                <option value="">— Select —</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
            <div className="field">
              <label>Age</label>
              <input
                type="text"
                placeholder="e.g. 5"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Class / Form</label>
              <input
                type="text"
                placeholder="e.g. Nursery 2, JSS3A"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Academic Session</label>
              <input
                type="text"
                placeholder="e.g. 2025/2026"
                value={session}
                onChange={(e) => setSession(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Term</label>
              <select value={term} onChange={(e) => setTerm(e.target.value)}>
                <option value="">— Select —</option>
                <option>First Term</option>
                <option>Second Term</option>
                <option>Third Term</option>
              </select>
            </div>
            <div className="field">
              <label>Class Average Score (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                placeholder="e.g. 85.7"
                value={classAvg}
                onChange={(e) => setClassAvg(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* STEP 2 ATTENDANCE */}
        <div className="step-label">Step 2 — Attendance</div>
        <div className="card">
          <div className="card-title">
            <span className="ic">📅</span>Attendance Record
          </div>
          <div className="attend-grid">
            <div className="field">
              <label>Days School Opened</label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 112"
                value={daysOpened}
                onChange={(e) => setDaysOpened(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Days Present</label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 110"
                value={daysPresent}
                onChange={(e) => setDaysPresent(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Days Absent (auto)</label>
              <input
                type="number"
                min="0"
                placeholder="auto"
                value={daysAbsent}
                readOnly
              />
            </div>
          </div>
        </div>

        {/* STEP 3 SUBJECTS */}
        <div className="step-label">
          Step 3 — Cognitive Domain (Subjects & Scores)
        </div>
        <div className="card">
          <div className="card-title">
            <span className="ic">📚</span>Subjects, CA & Exam Scores
          </div>
          <p className="hint">
            CA (/40) · Exam (/60) · Total (auto) · Session Avg (optional) ·
            Grade & Remarks
          </p>
          <div className="subjects-wrap">
            <table className="stbl">
              <thead>
                <tr>
                  <th style={{ width: "22px" }}>#</th>
                  <th style={{ width: "120px", textAlign: "left" }}>Subject</th>
                  <th style={{ width: "45px" }}>CA</th>
                  <th style={{ width: "45px" }}>Ex</th>
                  <th style={{ width: "40px" }}>Tot</th>
                  <th style={{ width: "45px" }}>SAvg</th>
                  <th style={{ width: "30px" }}>Gr</th>
                  <th style={{ width: "28px" }}></th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s, idx) => {
                  const ca = s.ca !== "" ? parseFloat(s.ca) : null;
                  const ex = s.exam !== "" ? parseFloat(s.exam) : null;
                  const tt =
                    ca !== null || ex !== null ? (ca || 0) + (ex || 0) : null;
                  const { g } =
                    tt !== null ? grade(tt) : { g: "—", remark: "—" };
                  const gradeClass =
                    g === "A"
                      ? "gA"
                      : g === "B"
                        ? "gB"
                        : g === "C"
                          ? "gC"
                          : g === "D"
                            ? "gD"
                            : g === "F"
                              ? "gF"
                              : "g_";

                  return (
                    <tr key={s.id}>
                      <td style={{ color: "#bbb", fontSize: ".75rem" }}>
                        {idx + 1}
                      </td>
                      <td>
                        <input
                          type="text"
                          placeholder="Subject"
                          value={s.sub}
                          onChange={(e) =>
                            updateSubject(s.id, "sub", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          max="40"
                          placeholder="0–40"
                          value={s.ca}
                          onChange={(e) =>
                            updateSubject(s.id, "ca", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0–60"
                          value={s.exam}
                          onChange={(e) =>
                            updateSubject(s.id, "exam", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <span className="cc">{tt !== null ? tt : "—"}</span>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          placeholder="optional"
                          value={s.sa}
                          onChange={(e) =>
                            updateSubject(s.id, "sa", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <span className={`gb ${gradeClass}`}>{g}</span>
                      </td>
                      <td>
                        <button
                          className="btn btn-del"
                          onClick={() => removeRow(s.id)}
                          title="Remove subject"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="row-btns">
            <button className="btn btn-ghost" onClick={() => addRow()}>
              ＋ Add Subject
            </button>
            <button className="btn btn-ghost" onClick={() => addBulkRows(5)}>
              ＋ Add 5 More
            </button>
          </div>
        </div>

        {/* LIVE SUMMARY */}
        <div className="summary-strip">
          <div className="stat">
            <span className="sl">Subjects</span>
            <span className="sv">{summary.count}</span>
          </div>
          <div className="stat">
            <span className="sl">Term Avg</span>
            <span className="sv">{summary.termAvg}</span>
          </div>
          <div className="stat">
            <span className="sl">Final Avg</span>
            <span className="sv">{summary.finalAvg}</span>
          </div>
          <div className="stat">
            <span className="sl">Highest</span>
            <span className="sv pass">{summary.highest}</span>
          </div>
          <div className="stat">
            <span className="sl">Lowest</span>
            <span className="sv fail">{summary.lowest}</span>
          </div>
          <div className="stat">
            <span className="sl">Final Grade</span>
            <span className="sv">{summary.finalGrade}</span>
          </div>
        </div>

        {/* STEP 4 DOMAINS */}
        <div className="step-label">
          Step 4 — Affective Domain & Psychomotor Skills
        </div>
        <div className="card">
          <div className="card-title">
            <span className="ic">🌱</span>Behavioural & Skills Assessment
          </div>
          <p className="hint">
            5 = Excellent · 4 = Very Good · 3 = Good · 2 = Average · 1 = Below
            Average · Leave blank if not assessed
          </p>
          <div className="domain-grid">
            <div className="dom-section">
              <h3>Affective Domain</h3>
              <table className="dom-tbl">
                <tbody>
                  {[
                    "Punctuality",
                    "Perseverance",
                    "Neatness",
                    "Honesty",
                    "Attentiveness",
                    "Politeness",
                    "Leadership",
                    "Relationship with Students",
                    "Emotional Stability",
                    "Health",
                  ].map((label, i) => (
                    <tr key={`a${i}`}>
                      <td>{label}</td>
                      <td>
                        <select
                          value={affective[`a${i}`] || ""}
                          onChange={(e) =>
                            setAffective({
                              ...affective,
                              [`a${i}`]: e.target.value,
                            })
                          }
                        >
                          <option value="">—</option>
                          <option>5</option>
                          <option>4</option>
                          <option>3</option>
                          <option>2</option>
                          <option>1</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="dom-section">
              <h3>Psychomotor Skills</h3>
              <table className="dom-tbl">
                <tbody>
                  {[
                    "Handling of Tools",
                    "Sports and Games",
                    "Musical Skills",
                    "Drawing & Painting",
                    "Verbal Fluency",
                    "Writing",
                  ].map((label, i) => (
                    <tr key={`p${i}`}>
                      <td>{label}</td>
                      <td>
                        <select
                          value={psychomotor[`p${i}`] || ""}
                          onChange={(e) =>
                            setPsychomotor({
                              ...psychomotor,
                              [`p${i}`]: e.target.value,
                            })
                          }
                        >
                          <option value="">—</option>
                          <option>5</option>
                          <option>4</option>
                          <option>3</option>
                          <option>2</option>
                          <option>1</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* STEP 5 REMARKS */}
        <div className="step-label">Step 5 — Remarks & Next Term</div>
        <div className="card">
          <div className="card-title">
            <span className="ic">✍️</span>Remarks & Comments
          </div>
          <div className="form-grid">
            <div className="field">
              <label>Class Teacher's Name</label>
              <input
                type="text"
                placeholder="e.g. Mrs. Adaeze Nwosu"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Head Teacher's Name</label>
              <input
                type="text"
                placeholder="e.g. Mr. Emeka Obi"
                value={headTeacherName}
                onChange={(e) => setHeadTeacherName(e.target.value)}
              />
            </div>
            <div className="field full">
              <label>Class Teacher's Remark</label>
              <textarea
                placeholder="e.g. Giovanni has done well this term. Keep it up boy..."
                value={teacherRemark}
                onChange={(e) => setTeacherRemark(e.target.value)}
              />
            </div>
            <div className="field full">
              <label>Head Teacher's Comment</label>
              <textarea
                placeholder="e.g. An excellent performance keep it up."
                value={headRemark}
                onChange={(e) => setHeadRemark(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Next Term Begins</label>
              <input
                type="text"
                placeholder="e.g. 4th May 2026"
                value={nextTerm}
                onChange={(e) => setNextTerm(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Promotion Status (optional)</label>
              <select
                value={promotion}
                onChange={(e) => setPromotion(e.target.value)}
              >
                <option value="">— Select —</option>
                <option>Promoted to Next Class</option>
                <option>Repeated – Academic Performance</option>
                <option>Repeated – Attendance</option>
                <option>Graduated</option>
                <option>Pending Review</option>
              </select>
            </div>
          </div>
        </div>

        <div className="export-row">
          <button className="btn btn-ghost" onClick={clearAll}>
            🗑 Clear All
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => handleSaveDraft(false)}
          >
            💾 Save Draft Progress
          </button>
          <button className="btn btn-gold" onClick={exportPDF}>
            ⬇ Export Full PDF Report
          </button>
        </div>
      </div>

      {/* TOAST */}
      <div className={`toast ${toast.type} ${toast.show ? "show" : ""}`}>
        {toast.message}
      </div>
    </div>
  );
}
