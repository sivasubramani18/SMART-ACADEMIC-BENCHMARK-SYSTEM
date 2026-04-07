import bcrypt from "bcryptjs";

const DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "IT", "AIML"];
const SKILLS = ["PYTHON", "JAVA", "SQL", "DSA", "CLOUD", "ML"];
const TRACKS = ["AI Engineer", "Full Stack Developer", "Core Engineering", "Cloud Engineer", "Security Analyst", "Data Analyst"];
const FOCUS = ["Machine Learning", "Web Engineering", "Core Skills", "Data Science", "Cloud", "Embedded Systems"];

function round(value, digits = 2) {
  return Number(Number(value).toFixed(digits));
}

function createName(index) {
  const first = ["Aarav", "Diya", "Harish", "Nila", "Rahul", "Meera", "Vignesh", "Aditya", "Sanjana", "Ishaan", "Pooja", "Karthik"];
  const last = ["Raman", "Narayanan", "Kumar", "Venkatesh", "Iyer", "Suresh", "Prabhu", "Sen", "Paul", "Malik", "Nair", "Raj"];
  return `${first[index % first.length]} ${last[Math.floor(index / first.length) % last.length]}`;
}

export function buildMongoSeedData(count = 120) {
  const passwordHashStudent = bcrypt.hashSync("student123", 10);
  const passwordHashFaculty = bcrypt.hashSync("faculty123", 10);
  const passwordHashAdmin = bcrypt.hashSync("admin123", 10);

  const adminUsers = [
    {
      name: "System Admin",
      email: "admin@smartacademic.local",
      passwordHash: passwordHashAdmin,
      role: "admin",
      dept: null,
      roll: null,
      phone: "9000000000",
    },
  ];

  const facultyProfiles = DEPARTMENTS.map((dept, index) => ({
    name: `Dr. ${["Kavya", "Priya", "Arun", "Surya", "Renuka", "Mohan"][index]} ${["Rao", "Menon", "Kumar", "Das", "Devi", "Raj"][index]}`,
    email: `faculty.${dept.toLowerCase()}@smartacademic.local`,
    dept,
    designation: "Assistant Professor",
    phone: `98${String(index + 1).padStart(8, "0")}`,
    officeLocation: `Block ${String.fromCharCode(65 + index)} - Room ${100 + index}`,
  }));

  const facultyUsers = facultyProfiles.map((faculty) => ({
    name: faculty.name,
    email: faculty.email,
    passwordHash: passwordHashFaculty,
    role: "faculty",
    dept: faculty.dept,
    roll: null,
    phone: faculty.phone,
  }));

  const students = [];
  const studentUsers = [];
  const academics = [];
  const subjects = [];
  const psResults = [];
  const activities = [];

  for (let i = 1; i <= count; i += 1) {
    const roll = `STD${String(i).padStart(3, "0")}`;
    const dept = DEPARTMENTS[(i - 1) % DEPARTMENTS.length];
    const name = createName(i - 1);
    const email = `${roll.toLowerCase()}@smartacademic.local`;
    const baseCgpa = 6.7 + ((i * 7) % 27) / 10;
    const attendance = 72 + ((i * 5) % 25);
    const faculty = facultyProfiles[(i - 1) % facultyProfiles.length];
    const targetCgpa = Math.min(9.8, round(baseCgpa + 0.5 + ((i % 4) * 0.1)));

    students.push({
      roll,
      name,
      dept,
      batch: "2023-2027",
      email,
      phone: `9${String(700000000 + i).padStart(9, "0")}`,
      mentor: faculty.name,
      attendance,
      targetCgpa,
      placementTrack: TRACKS[(i - 1) % TRACKS.length],
      focusArea: FOCUS[(i - 1) % FOCUS.length],
      creditsCompleted: 90 + (i % 35),
    });

    studentUsers.push({
      name,
      email,
      passwordHash: passwordHashStudent,
      role: "student",
      dept,
      roll,
      phone: `9${String(700000000 + i).padStart(9, "0")}`,
    });

    for (let sem = 1; sem <= 6; sem += 1) {
      const cgpa = Math.min(9.8, round(baseCgpa + sem * 0.12));
      const sgpa = Math.min(9.9, round(cgpa + (sem % 2 === 0 ? 0.14 : 0.08)));
      academics.push({
        roll,
        sem,
        sgpa,
        cgpa,
        attendance: Math.max(65, attendance - (6 - sem)),
      });

      ["Mathematics", "Core Subject", "Lab", "Communication", "Mini Project"].forEach((label, subjectIndex) => {
        const mark = Math.min(98, Math.max(48, Math.round(cgpa * 10 + 7 - subjectIndex * 3 + sem)));
        const category = label === "Lab" ? "PRACTICAL" : "THEORY";
        subjects.push({
          roll,
          sem,
          subjectCode: `${dept}${sem}${subjectIndex + 1}`,
          subjectName: `${dept} ${label} ${sem}`,
          category,
          credits: category === "PRACTICAL" ? 2 : 4,
          mark,
          gradePoint: round(mark / 10, 1),
          status: mark >= 50 ? "PASS" : "REVIEW",
        });
      });
    }

    SKILLS.forEach((skill, index) => {
      psResults.push({
        roll,
        skill,
        level: (index % 3) + 1,
        attempts: 1 + ((i + index) % 3),
        points: Math.min(100, 52 + ((i * 3 + index * 7) % 45)),
        status: 52 + ((i * 3 + index * 7) % 45) >= 60 ? "PASS" : "FAIL",
        date: new Date(2026, 2, ((i + index) % 25) + 1),
      });
    });

    activities.push({
      roll,
      title: "Student record onboarded",
      description: "Profile available for academics, subjects, and benchmark tracking.",
      type: "SYSTEM",
      createdAt: new Date(2026, 3, (i % 27) + 1),
    });
  }

  return {
    users: [...adminUsers, ...facultyUsers, ...studentUsers],
    facultyProfiles,
    students,
    academics,
    subjects,
    psResults,
    activities,
    announcements: [],
    interventions: [],
  };
}
