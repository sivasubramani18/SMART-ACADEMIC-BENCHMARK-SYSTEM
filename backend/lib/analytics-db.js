import Student from "../models/Student.js";
import Academic from "../models/Academic.js";
import SubjectMark from "../models/SubjectMark.js";
import PSResult from "../models/PSResult.js";
import Activity from "../models/Activity.js";
import Announcement from "../models/Announcement.js";
import Intervention from "../models/Intervention.js";

function round(value, digits = 2) {
  return Number(Number(value || 0).toFixed(digits));
}

function latestByRoll(rows, roll) {
  const filtered = rows.filter((row) => row.roll === roll).sort((a, b) => a.sem - b.sem);
  return filtered.at(-1) || null;
}

function buildSummary(student, academics, ps) {
  const latest = academics.at(-1) || null;
  const avgSgpa = academics.length ? round(academics.reduce((sum, row) => sum + (row.sgpa || 0), 0) / academics.length) : null;
  const totalPsPoints = ps.reduce((sum, row) => sum + (row.points || 0), 0);
  const passCount = ps.filter((row) => row.status === "PASS").length;
  const readinessScore = round((((latest?.cgpa || 0) * 6) + ((student?.attendance || 0) * 0.2) + (totalPsPoints * 0.04)) / 10);
  const improvementDelta = academics.length > 1 ? round((latest?.cgpa || 0) - (academics[academics.length - 2]?.cgpa || 0)) : 0;

  return {
    latestSem: latest?.sem ?? null,
    latestCgpa: latest?.cgpa ?? null,
    avgSgpa,
    totalPsPoints,
    psRecords: ps.length,
    academicRecords: academics.length,
    attendance: student?.attendance ?? null,
    passRate: ps.length ? round((passCount / ps.length) * 100) : 0,
    readinessScore,
    improvementDelta,
  };
}

function buildSubjectAnalytics(rows) {
  const latestSem = Math.max(...rows.map((row) => row.sem), 0);
  const latestSemRows = rows.filter((row) => row.sem === latestSem);
  const strongest = [...rows].sort((a, b) => b.mark - a.mark)[0] || null;
  const weakest = [...rows].sort((a, b) => a.mark - b.mark)[0] || null;
  const grouped = Object.values(
    rows.reduce((acc, row) => {
      if (!acc[row.subjectName]) {
        acc[row.subjectName] = { subjectName: row.subjectName, category: row.category, attempts: 0, totalMarks: 0, credits: row.credits };
      }
      acc[row.subjectName].attempts += 1;
      acc[row.subjectName].totalMarks += row.mark;
      return acc;
    }, {})
  ).map((item) => ({ ...item, averageMark: round(item.totalMarks / item.attempts) }))
    .sort((a, b) => b.averageMark - a.averageMark);

  const theoryRows = rows.filter((row) => row.category === "THEORY");
  const practicalRows = rows.filter((row) => row.category === "PRACTICAL");

  return {
    latestSem,
    strongest,
    weakest,
    latestSemRows,
    subjectAverages: grouped,
    theoryAverage: theoryRows.length ? round(theoryRows.reduce((sum, row) => sum + row.mark, 0) / theoryRows.length) : 0,
    practicalAverage: practicalRows.length ? round(practicalRows.reduce((sum, row) => sum + row.mark, 0) / practicalRows.length) : 0,
  };
}

function buildRecommendations(student, summary, subjectAnalytics, ps) {
  const weakSkill = [...ps].sort((a, b) => a.points - b.points)[0];
  const recommendations = [];

  if ((summary.attendance || 0) < 85) {
    recommendations.push({ title: "Recover attendance momentum", detail: "Attendance is below the healthy benchmark. Plan a quick follow-up with mentor and track the next cycle closely.", priority: "high" });
  }
  if (student?.targetCgpa && summary.latestCgpa !== null && summary.latestCgpa < student.targetCgpa) {
    recommendations.push({ title: "Close the target CGPA gap", detail: `Current CGPA is ${round(student.targetCgpa - summary.latestCgpa)} below target. Focus first on the weakest subject cluster.`, priority: "medium" });
  }
  if (subjectAnalytics.weakest) {
    recommendations.push({ title: `Revise ${subjectAnalytics.weakest.subjectName}`, detail: `This subject is currently the lowest-scoring area at ${subjectAnalytics.weakest.mark}.`, priority: "medium" });
  }
  if (weakSkill) {
    recommendations.push({ title: `Strengthen ${weakSkill.skill}`, detail: `Current score is ${weakSkill.points}. A focused practice sprint can improve benchmark standing quickly.`, priority: "medium" });
  }
  return recommendations;
}

export async function getStudentDashboard(roll) {
  const [student, academics, subjectRows, psRows, activities, interventions, announcements] = await Promise.all([
    Student.findOne({ roll }).lean(),
    Academic.find({ roll }).sort({ sem: 1 }).lean(),
    SubjectMark.find({ roll }).sort({ sem: 1, subjectName: 1 }).lean(),
    PSResult.find({ roll }).sort({ skill: 1, level: 1 }).lean(),
    Activity.find({ roll }).sort({ createdAt: -1 }).limit(20).lean(),
    Intervention.find({ roll }).sort({ createdAt: -1 }).lean(),
    Announcement.find({ audience: { $in: ["ALL", "STUDENT"] } }).sort({ date: -1 }).lean(),
  ]);

  if (!student) return null;

  const summary = buildSummary(student, academics, psRows);
  const subjectAnalytics = buildSubjectAnalytics(subjectRows);
  const recommendations = buildRecommendations(student, summary, subjectAnalytics, psRows);

  return {
    student,
    summary,
    academics,
    subjects: subjectRows,
    ps: psRows,
    activities,
    interventions,
    announcements,
    recommendations,
    subjectAnalytics,
  };
}

export async function buildCgpaRanking(dept) {
  const [students, academics] = await Promise.all([
    Student.find(dept ? { dept } : {}).lean(),
    Academic.find().sort({ sem: 1 }).lean(),
  ]);

  return students
    .map((student) => {
      const latest = latestByRoll(academics, student.roll);
      if (!latest) return null;
      return { roll: student.roll, name: student.name, dept: student.dept, sem: latest.sem, cgpa: latest.cgpa, attendance: student.attendance };
    })
    .filter(Boolean)
    .sort((a, b) => b.cgpa - a.cgpa || b.attendance - a.attendance || a.roll.localeCompare(b.roll));
}

export async function buildSgpaRanking(sem, dept) {
  const [students, academics] = await Promise.all([
    Student.find(dept ? { dept } : {}).lean(),
    Academic.find({ sem }).lean(),
  ]);

  const academicMap = new Map(academics.map((row) => [`${row.roll}:${row.sem}`, row]));
  return students
    .map((student) => {
      const row = academicMap.get(`${student.roll}:${sem}`);
      if (!row) return null;
      return { roll: student.roll, name: student.name, dept: student.dept, sem, sgpa: row.sgpa, attendance: row.attendance ?? student.attendance };
    })
    .filter(Boolean)
    .sort((a, b) => b.sgpa - a.sgpa || b.attendance - a.attendance || a.roll.localeCompare(b.roll));
}

export async function buildPsRanking(skill, level, dept) {
  const [students, psRows] = await Promise.all([
    Student.find(dept ? { dept } : {}).lean(),
    PSResult.find(level === null ? { skill } : { skill, level }).lean(),
  ]);

  const psMap = new Map(psRows.map((row) => [row.roll, row]));
  return students
    .map((student) => {
      const row = psMap.get(student.roll);
      if (!row) return null;
      return { roll: student.roll, name: student.name, dept: student.dept, skill: row.skill, level: row.level, points: row.points, attempts: row.attempts, status: row.status, date: row.date };
    })
    .filter(Boolean)
    .sort((a, b) => b.points - a.points || a.attempts - b.attempts || a.roll.localeCompare(b.roll));
}

function rankBundle(rows, roll, dept) {
  const meIndex = rows.findIndex((row) => row.roll === roll);
  const deptRows = rows.filter((row) => row.dept === dept);
  const deptIndex = deptRows.findIndex((row) => row.roll === roll);
  return {
    meRow: meIndex >= 0 ? rows[meIndex] : null,
    myOverallRank: meIndex >= 0 ? meIndex + 1 : null,
    myDeptRank: deptIndex >= 0 ? deptIndex + 1 : null,
    deptRows,
  };
}

export async function getCgpaBenchmark(roll) {
  const student = await Student.findOne({ roll }).lean();
  if (!student) return null;
  const rows = await buildCgpaRanking();
  const { meRow, myOverallRank, myDeptRank, deptRows } = rankBundle(rows, roll, student.dept);
  const overallAvg = rows.length ? round(rows.reduce((sum, row) => sum + row.cgpa, 0) / rows.length) : null;
  const deptAvg = deptRows.length ? round(deptRows.reduce((sum, row) => sum + row.cgpa, 0) / deptRows.length) : null;
  return {
    ok: true,
    me: student,
    my: meRow ? { sem: meRow.sem, cgpa: meRow.cgpa, overallRank: myOverallRank, overallTotal: rows.length, deptRank: myDeptRank, deptTotal: deptRows.length } : { sem: null, cgpa: null, overallRank: null, overallTotal: rows.length, deptRank: null, deptTotal: deptRows.length },
    overall: { topper: rows[0] || null, averageCgpa: overallAvg },
    department: { dept: student.dept, topper: deptRows[0] || null, averageCgpa: deptAvg },
    compare: { top5Overall: rows.slice(0, 5), top5Dept: deptRows.slice(0, 5) },
  };
}

export async function getSgpaBenchmark(roll, sem) {
  const student = await Student.findOne({ roll }).lean();
  if (!student) return null;
  const rows = await buildSgpaRanking(sem);
  const { meRow, myOverallRank, myDeptRank, deptRows } = rankBundle(rows, roll, student.dept);
  const overallAvg = rows.length ? round(rows.reduce((sum, row) => sum + row.sgpa, 0) / rows.length) : null;
  const deptAvg = deptRows.length ? round(deptRows.reduce((sum, row) => sum + row.sgpa, 0) / deptRows.length) : null;
  return {
    ok: true,
    me: student,
    my: meRow ? { sem, sgpa: meRow.sgpa, overallRank: myOverallRank, overallTotal: rows.length, deptRank: myDeptRank, deptTotal: deptRows.length } : { sem, sgpa: null, overallRank: null, overallTotal: rows.length, deptRank: null, deptTotal: deptRows.length },
    overall: { topper: rows[0] || null, averageSgpa: overallAvg },
    department: { dept: student.dept, topper: deptRows[0] || null, averageSgpa: deptAvg },
    compare: { top5Overall: rows.slice(0, 5), top5Dept: deptRows.slice(0, 5) },
  };
}

export async function getPsBenchmark(roll, skill, level) {
  const student = await Student.findOne({ roll }).lean();
  if (!student) return null;
  const rows = await buildPsRanking(skill, level);
  const { meRow, myOverallRank, myDeptRank, deptRows } = rankBundle(rows, roll, student.dept);
  const overallAvg = rows.length ? round(rows.reduce((sum, row) => sum + row.points, 0) / rows.length) : null;
  const deptAvg = deptRows.length ? round(deptRows.reduce((sum, row) => sum + row.points, 0) / deptRows.length) : null;
  return {
    ok: true,
    me: student,
    my: meRow ? { skill, level, points: meRow.points, attempts: meRow.attempts, status: meRow.status, overallRank: myOverallRank, overallTotal: rows.length, deptRank: myDeptRank, deptTotal: deptRows.length } : { skill, level, points: null, attempts: null, status: null, overallRank: null, overallTotal: rows.length, deptRank: null, deptTotal: deptRows.length },
    overall: { topper: rows[0] || null, averagePoints: overallAvg },
    department: { dept: student.dept, topper: deptRows[0] || null, averagePoints: deptAvg },
    compare: { top5Overall: rows.slice(0, 5), top5Dept: deptRows.slice(0, 5) },
  };
}

export async function getAdminOverview() {
  const [students, academics, psResults, interventions, announcements] = await Promise.all([
    Student.find().lean(),
    Academic.find().sort({ sem: 1 }).lean(),
    PSResult.find().lean(),
    Intervention.find().sort({ createdAt: -1 }).lean(),
    Announcement.find().sort({ date: -1 }).lean(),
  ]);

  const deptMap = new Map();
  const rankings = students
    .map((student) => {
      const latest = latestByRoll(academics, student.roll);
      if (!latest) return null;
      return { roll: student.roll, name: student.name, dept: student.dept, cgpa: latest.cgpa, attendance: student.attendance };
    })
    .filter(Boolean)
    .sort((a, b) => b.cgpa - a.cgpa || b.attendance - a.attendance);

  for (const student of students) {
    const latest = latestByRoll(academics, student.roll);
    const studentPs = psResults.filter((row) => row.roll === student.roll);
    const entry = deptMap.get(student.dept) || { dept: student.dept, studentCount: 0, avgCgpa: 0, avgAttendance: 0, totalPsPoints: 0, riskCount: 0 };
    entry.studentCount += 1;
    entry.avgCgpa += latest?.cgpa || 0;
    entry.avgAttendance += student.attendance || 0;
    entry.totalPsPoints += studentPs.reduce((sum, row) => sum + row.points, 0);
    if ((latest?.cgpa || 0) < 7.5 || (student.attendance || 0) < 80) {
      entry.riskCount += 1;
    }
    deptMap.set(student.dept, entry);
  }

  const deptStats = [...deptMap.values()]
    .map((item) => ({
      ...item,
      avgCgpa: round(item.avgCgpa / item.studentCount),
      avgAttendance: round(item.avgAttendance / item.studentCount),
      avgPsPoints: round(item.totalPsPoints / item.studentCount),
    }))
    .sort((a, b) => b.avgCgpa - a.avgCgpa);

  const watchlist = students
    .map((student) => {
      const latest = latestByRoll(academics, student.roll);
      const studentPs = psResults.filter((row) => row.roll === student.roll);
      const summary = buildSummary(student, academics.filter((row) => row.roll === student.roll).sort((a, b) => a.sem - b.sem), studentPs);
      return {
        roll: student.roll,
        name: student.name,
        dept: student.dept,
        cgpa: latest?.cgpa || 0,
        attendance: student.attendance || 0,
        readinessScore: summary.readinessScore,
        riskLabel: summary.readinessScore < 6.5 ? "High" : summary.readinessScore < 7.5 ? "Medium" : "Stable",
      };
    })
    .sort((a, b) => a.readinessScore - b.readinessScore)
    .slice(0, 10);

  const overallAvgCgpa = rankings.length ? round(rankings.reduce((sum, row) => sum + row.cgpa, 0) / rankings.length) : 0;
  const totalPsPoints = psResults.reduce((sum, row) => sum + row.points, 0);

  return {
    summary: {
      totalStudents: students.length,
      overallAvgCgpa,
      totalPsPoints,
      highRiskCount: watchlist.filter((item) => item.riskLabel === "High").length,
      topPerformer: rankings[0] || null,
    },
    deptStats,
    watchlist,
    announcements,
    interventions,
  };
}

export async function getFacultyOverview(dept) {
  const [students, academics, psRows, subjectRows, interventions] = await Promise.all([
    Student.find({ dept }).lean(),
    Academic.find().sort({ sem: 1 }).lean(),
    PSResult.find().lean(),
    SubjectMark.find().lean(),
    Intervention.find({ dept }).sort({ createdAt: -1 }).lean(),
  ]);

  const roster = students.map((student) => {
    const studentAcademics = academics.filter((row) => row.roll === student.roll).sort((a, b) => a.sem - b.sem);
    const studentPs = psRows.filter((row) => row.roll === student.roll);
    const studentSubjects = subjectRows.filter((row) => row.roll === student.roll);
    const latest = studentAcademics.at(-1) || null;
    const subjectAnalytics = buildSubjectAnalytics(studentSubjects);
    const summary = buildSummary(student, studentAcademics, studentPs);
    return {
      roll: student.roll,
      name: student.name,
      dept: student.dept,
      mentor: student.mentor,
      attendance: student.attendance,
      latestCgpa: latest?.cgpa || 0,
      latestSem: latest?.sem || 0,
      readinessScore: summary.readinessScore,
      totalPsPoints: summary.totalPsPoints,
      weakSkill: [...studentPs].sort((a, b) => a.points - b.points)[0]?.skill || "-",
      weakSubject: subjectAnalytics.weakest?.subjectName || "-",
    };
  }).sort((a, b) => b.latestCgpa - a.latestCgpa);

  return {
    dept,
    summary: {
      studentCount: roster.length,
      avgCgpa: roster.length ? round(roster.reduce((sum, row) => sum + row.latestCgpa, 0) / roster.length) : 0,
      avgAttendance: roster.length ? round(roster.reduce((sum, row) => sum + row.attendance, 0) / roster.length) : 0,
      avgReadiness: roster.length ? round(roster.reduce((sum, row) => sum + row.readinessScore, 0) / roster.length) : 0,
    },
    topStudents: roster.slice(0, 5),
    supportNeeded: [...roster].sort((a, b) => a.readinessScore - b.readinessScore).slice(0, 10),
    roster,
    interventions,
  };
}
