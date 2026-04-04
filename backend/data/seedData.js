import bcrypt from "bcryptjs";

const baseStudents = [
  { roll: "CSE001", name: "Aarav Raman", dept: "CSE", batch: "2022-2026", mentor: "Dr. Kavya Rao", targetCgpa: 9.2, attendance: 94, placementTrack: "AI Engineer", focusArea: "Machine Learning", creditsCompleted: 132 },
  { roll: "CSE002", name: "Diya Narayanan", dept: "CSE", batch: "2022-2026", mentor: "Dr. Kavya Rao", targetCgpa: 8.9, attendance: 91, placementTrack: "Full Stack Developer", focusArea: "Web Engineering", creditsCompleted: 130 },
  { roll: "CSE003", name: "Harish Kumar", dept: "CSE", batch: "2022-2026", mentor: "Dr. Arjun Bose", targetCgpa: 8.2, attendance: 82, placementTrack: "Data Analyst", focusArea: "Data Science", creditsCompleted: 124 },
  { roll: "ECE001", name: "Nila Venkatesh", dept: "ECE", batch: "2022-2026", mentor: "Dr. Priya Menon", targetCgpa: 9.1, attendance: 96, placementTrack: "Embedded Engineer", focusArea: "VLSI", creditsCompleted: 134 },
  { roll: "ECE002", name: "Rahul Iyer", dept: "ECE", batch: "2022-2026", mentor: "Dr. Priya Menon", targetCgpa: 8.4, attendance: 88, placementTrack: "IoT Developer", focusArea: "Signal Processing", creditsCompleted: 126 },
  { roll: "IT001", name: "Meera Suresh", dept: "IT", batch: "2022-2026", mentor: "Dr. Renuka Devi", targetCgpa: 9.0, attendance: 93, placementTrack: "Cloud Engineer", focusArea: "DevOps", creditsCompleted: 133 },
  { roll: "IT002", name: "Vignesh Prabhu", dept: "IT", batch: "2022-2026", mentor: "Dr. Renuka Devi", targetCgpa: 8.1, attendance: 79, placementTrack: "Security Analyst", focusArea: "Cybersecurity", creditsCompleted: 122 },
  { roll: "MECH001", name: "Aditya Sen", dept: "MECH", batch: "2022-2026", mentor: "Dr. Surya Das", targetCgpa: 8.5, attendance: 89, placementTrack: "Design Engineer", focusArea: "CAD Automation", creditsCompleted: 128 },
  { roll: "MECH002", name: "Sanjana Paul", dept: "MECH", batch: "2022-2026", mentor: "Dr. Surya Das", targetCgpa: 8.8, attendance: 92, placementTrack: "Manufacturing Analyst", focusArea: "Lean Systems", creditsCompleted: 129 },
  { roll: "AIML001", name: "Ishaan Malik", dept: "AIML", batch: "2022-2026", mentor: "Dr. Mohan Raj", targetCgpa: 9.3, attendance: 95, placementTrack: "ML Researcher", focusArea: "Deep Learning", creditsCompleted: 135 },
  { roll: "AIML002", name: "Pooja Nair", dept: "AIML", batch: "2022-2026", mentor: "Dr. Mohan Raj", targetCgpa: 8.7, attendance: 90, placementTrack: "AI Product Analyst", focusArea: "NLP", creditsCompleted: 127 },
  { roll: "CIVIL001", name: "Karthik Raj", dept: "CIVIL", batch: "2022-2026", mentor: "Dr. Leela Thomas", targetCgpa: 8.0, attendance: 84, placementTrack: "Project Planner", focusArea: "Urban Analytics", creditsCompleted: 121 },
];

const academicProfiles = {
  CSE001: [8.7, 8.9, 9.0, 9.1, 9.2, 9.28],
  CSE002: [8.3, 8.5, 8.6, 8.7, 8.82, 8.9],
  CSE003: [7.4, 7.6, 7.8, 7.9, 8.0, 8.08],
  ECE001: [8.6, 8.8, 9.0, 9.1, 9.18, 9.22],
  ECE002: [7.8, 8.0, 8.1, 8.2, 8.3, 8.38],
  IT001: [8.5, 8.7, 8.8, 8.9, 9.02, 9.08],
  IT002: [7.2, 7.4, 7.5, 7.7, 7.8, 7.86],
  MECH001: [7.9, 8.0, 8.1, 8.2, 8.3, 8.36],
  MECH002: [8.1, 8.2, 8.4, 8.5, 8.6, 8.68],
  AIML001: [8.9, 9.1, 9.2, 9.3, 9.34, 9.4],
  AIML002: [8.0, 8.2, 8.3, 8.4, 8.5, 8.58],
  CIVIL001: [7.1, 7.3, 7.4, 7.6, 7.7, 7.74],
};

const psProfiles = {
  CSE001: [["PYTHON", 3, 2, 92, "PASS"], ["JAVA", 2, 1, 86, "PASS"], ["SQL", 3, 1, 89, "PASS"], ["DSA", 3, 2, 91, "PASS"]],
  CSE002: [["PYTHON", 3, 2, 84, "PASS"], ["JAVA", 2, 2, 81, "PASS"], ["SQL", 2, 1, 78, "PASS"], ["DSA", 2, 2, 80, "PASS"]],
  CSE003: [["PYTHON", 2, 3, 68, "PASS"], ["JAVA", 2, 3, 64, "FAIL"], ["SQL", 2, 2, 71, "PASS"], ["DSA", 2, 3, 66, "PENDING"]],
  ECE001: [["PYTHON", 2, 2, 82, "PASS"], ["EMBEDDED", 3, 1, 93, "PASS"], ["MATLAB", 3, 1, 90, "PASS"], ["DSA", 2, 2, 77, "PASS"]],
  ECE002: [["PYTHON", 2, 3, 74, "PASS"], ["EMBEDDED", 2, 2, 79, "PASS"], ["MATLAB", 2, 2, 76, "PASS"], ["DSA", 1, 2, 60, "PENDING"]],
  IT001: [["PYTHON", 3, 1, 88, "PASS"], ["CLOUD", 3, 1, 91, "PASS"], ["SQL", 3, 1, 87, "PASS"], ["DSA", 2, 2, 82, "PASS"]],
  IT002: [["PYTHON", 2, 3, 69, "PASS"], ["SECURITY", 2, 2, 74, "PASS"], ["SQL", 2, 2, 70, "PASS"], ["DSA", 1, 3, 58, "FAIL"]],
  MECH001: [["PYTHON", 1, 2, 61, "PASS"], ["CAD", 3, 1, 88, "PASS"], ["SIMULATION", 2, 2, 79, "PASS"], ["DSA", 1, 3, 55, "PENDING"]],
  MECH002: [["PYTHON", 1, 2, 65, "PASS"], ["CAD", 3, 1, 90, "PASS"], ["SIMULATION", 2, 1, 84, "PASS"], ["DSA", 1, 2, 62, "PASS"]],
  AIML001: [["PYTHON", 3, 1, 96, "PASS"], ["ML", 3, 1, 98, "PASS"], ["SQL", 3, 1, 90, "PASS"], ["DSA", 3, 1, 94, "PASS"]],
  AIML002: [["PYTHON", 3, 2, 83, "PASS"], ["ML", 2, 2, 85, "PASS"], ["SQL", 2, 2, 78, "PASS"], ["DSA", 2, 2, 76, "PASS"]],
  CIVIL001: [["PYTHON", 1, 3, 54, "FAIL"], ["AUTOCAD", 2, 2, 73, "PASS"], ["SQL", 1, 2, 58, "PENDING"], ["DSA", 1, 3, 49, "FAIL"]],
};

const subjectTemplates = {
  CSE: [
    ["Engineering Mathematics", "THEORY", 4],
    ["Data Structures", "THEORY", 4],
    ["Database Systems", "THEORY", 3],
    ["Operating Systems", "THEORY", 3],
    ["Web Technologies Lab", "PRACTICAL", 2],
  ],
  ECE: [
    ["Signals and Systems", "THEORY", 4],
    ["Analog Circuits", "THEORY", 3],
    ["Microcontrollers", "THEORY", 3],
    ["Communication Systems", "THEORY", 4],
    ["Embedded Lab", "PRACTICAL", 2],
  ],
  IT: [
    ["Cloud Fundamentals", "THEORY", 4],
    ["Network Security", "THEORY", 4],
    ["Data Analytics", "THEORY", 3],
    ["Software Engineering", "THEORY", 3],
    ["DevOps Lab", "PRACTICAL", 2],
  ],
  MECH: [
    ["Thermodynamics", "THEORY", 4],
    ["Machine Design", "THEORY", 4],
    ["Fluid Mechanics", "THEORY", 3],
    ["Manufacturing Systems", "THEORY", 3],
    ["CAD Lab", "PRACTICAL", 2],
  ],
  AIML: [
    ["Probability for AI", "THEORY", 4],
    ["Machine Learning", "THEORY", 4],
    ["Deep Learning", "THEORY", 3],
    ["Natural Language Processing", "THEORY", 3],
    ["AI Studio Lab", "PRACTICAL", 2],
  ],
  CIVIL: [
    ["Structural Analysis", "THEORY", 4],
    ["Surveying", "THEORY", 3],
    ["Geotechnical Engineering", "THEORY", 4],
    ["Transportation Systems", "THEORY", 3],
    ["Civil CAD Lab", "PRACTICAL", 2],
  ],
};

function buildAcademics() {
  return baseStudents.flatMap((student) => {
    const scores = academicProfiles[student.roll] || [];
    return scores.map((cgpa, index) => {
      const sem = index + 1;
      const sgpa = Math.min(9.9, Number((cgpa + (sem % 2 === 0 ? 0.18 : 0.08)).toFixed(2)));
      return {
        roll: student.roll,
        sem,
        sgpa,
        cgpa,
        attendance: Math.max(70, Math.min(98, student.attendance - (6 - sem))),
        backlogs: cgpa < 7.6 ? 1 : 0,
        credits: 20 + (sem === 6 ? 2 : 0),
      };
    });
  });
}

function buildSubjects() {
  return baseStudents.flatMap((student, studentIndex) => {
    const academics = academicProfiles[student.roll] || [];
    const template = subjectTemplates[student.dept] || subjectTemplates.CSE;

    return academics.flatMap((cgpa, semIndex) => {
      const sem = semIndex + 1;
      return template.map(([name, category, credits], subjectIndex) => {
        const adjustment = 10 - subjectIndex * 1.6 + semIndex * 0.3 - studentIndex * 0.08;
        const mark = Math.max(58, Math.min(98, Math.round(cgpa * 10 + adjustment)));
        return {
          roll: student.roll,
          sem,
          subjectCode: `${student.dept}${sem}${subjectIndex + 1}`,
          subjectName: name,
          category,
          credits,
          mark,
          gradePoint: Number((mark / 10).toFixed(1)),
          status: mark >= 60 ? "PASS" : "REVIEW",
        };
      });
    });
  });
}

function buildPsResults() {
  return Object.entries(psProfiles).flatMap(([roll, rows], index) =>
    rows.map(([skill, level, attempts, points, status], rowIndex) => ({
      roll,
      skill,
      level,
      attempts,
      points,
      status,
      date: new Date(2026, 2, 4 - rowIndex - index).toISOString(),
    }))
  );
}

function buildActivities() {
  return baseStudents.flatMap((student, studentIndex) => {
    const latestCgpa = academicProfiles[student.roll][academicProfiles[student.roll].length - 1];
    return [
      { id: `act-${student.roll}-1`, roll: student.roll, title: "Academic snapshot updated", description: `Latest CGPA recorded at ${latestCgpa}.`, type: "ACADEMIC", createdAt: new Date(2026, 3, 1, 9, studentIndex).toISOString() },
      { id: `act-${student.roll}-2`, roll: student.roll, title: "Benchmark recalculated", description: `Your comparative ranking for ${student.dept} was refreshed.`, type: "SYSTEM", createdAt: new Date(2026, 2, 28, 11, studentIndex).toISOString() },
      { id: `act-${student.roll}-3`, roll: student.roll, title: "Skill progress recorded", description: `${student.focusArea} practice lane synced with latest problem-solving performance.`, type: "PS", createdAt: new Date(2026, 2, 26, 15, studentIndex).toISOString() },
    ];
  });
}

function buildAnnouncements() {
  return [
    { id: "announce-1", title: "Placement Readiness Sprint", message: "Students with CGPA above 8.0 are invited to the resume and mock interview sprint next Monday.", audience: "ALL", priority: "HIGH", date: new Date(2026, 3, 2, 10, 0).toISOString() },
    { id: "announce-2", title: "Department Review Cycle", message: "Faculty mentors should review at-risk students and update action notes before April 10.", audience: "FACULTY", priority: "MEDIUM", date: new Date(2026, 3, 3, 9, 30).toISOString() },
  ];
}

function buildInterventions() {
  return [
    { id: "int-1", roll: "CSE003", owner: "Dr. Arjun Bose", status: "OPEN", note: "Low DSA progress. Needs weekly practice review." },
    { id: "int-2", roll: "IT002", owner: "Dr. Renuka Devi", status: "OPEN", note: "Attendance dip and weak security assessment consistency." },
    { id: "int-3", roll: "CIVIL001", owner: "Dr. Leela Thomas", status: "IN_PROGRESS", note: "Recommend structured lab support and SQL remediation." },
  ];
}

export function buildSeedData() {
  const academics = buildAcademics();
  const subjects = buildSubjects();
  const psResults = buildPsResults();
  const activities = buildActivities();
  const announcements = buildAnnouncements();
  const interventions = buildInterventions();

  const users = [
    { id: "admin-1", name: "System Admin", email: "admin@smartacademic.local", passwordHash: bcrypt.hashSync("admin123", 10), role: "admin", dept: null, roll: null },
    { id: "faculty-1", name: "Dr. Kavya Rao", email: "faculty.cse@smartacademic.local", passwordHash: bcrypt.hashSync("faculty123", 10), role: "faculty", dept: "CSE", roll: null },
    ...baseStudents.map((student) => ({ id: `user-${student.roll}`, name: student.name, email: `${student.roll.toLowerCase()}@smartacademic.local`, passwordHash: bcrypt.hashSync("student123", 10), role: "student", dept: student.dept, roll: student.roll })),
  ];

  return {
    generatedAt: new Date().toISOString(),
    users,
    students: baseStudents,
    academics,
    subjects,
    psResults,
    activities,
    announcements,
    interventions,
  };
}

export function getDemoAccounts() {
  return [
    { role: "Admin", email: "admin@smartacademic.local", password: "admin123", description: "Institution-wide command center" },
    { role: "Faculty", email: "faculty.cse@smartacademic.local", password: "faculty123", description: "Department monitoring and intervention console" },
    { role: "Student", email: "cse001@smartacademic.local", password: "student123", description: "Student success workspace" },
  ];
}
