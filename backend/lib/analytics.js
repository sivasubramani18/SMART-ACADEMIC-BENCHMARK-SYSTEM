function round(value, digits = 2) {
  return Number(Number(value).toFixed(digits));
}

export function getStudentByRoll(store, roll) {
  return store.students.find((student) => student.roll === roll) || null;
}

export function getAcademicRows(store, roll) {
  return store.academics.filter((row) => row.roll === roll).sort((a, b) => a.sem - b.sem);
}

export function getLatestAcademic(store, roll) {
  const academics = getAcademicRows(store, roll);
  return academics.at(-1) || null;
}

export function getSubjectRows(store, roll) {
  return (store.subjects || []).filter((row) => row.roll === roll).sort((a, b) => a.sem - b.sem || a.subjectName.localeCompare(b.subjectName));
}

export function getPsRows(store, roll) {
  return store.psResults
    .filter((row) => row.roll === roll)
    .sort((a, b) => a.skill.localeCompare(b.skill) || a.level - b.level);
}

export function getActivities(store, roll, limit = 10) {
  return store.activities
    .filter((activity) => activity.roll === roll)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);
}

export function getStudentSummary(store, roll) {
  const student = getStudentByRoll(store, roll);
  const academics = getAcademicRows(store, roll);
  const ps = getPsRows(store, roll);
  const latest = academics.at(-1) || null;
  const avgSgpa = academics.length ? round(academics.reduce((sum, row) => sum + row.sgpa, 0) / academics.length) : null;
  const totalPsPoints = ps.reduce((sum, row) => sum + row.points, 0);
  const passCount = ps.filter((row) => row.status === "PASS").length;
  const readinessScore = round(((latest?.cgpa || 0) * 6 + (student?.attendance || 0) * 0.2 + totalPsPoints * 0.04) / 10);
  const improvementDelta = academics.length > 1 ? round(latest.cgpa - academics[academics.length - 2].cgpa) : 0;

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

export function getSubjectAnalytics(store, roll) {
  const rows = getSubjectRows(store, roll);
  const latestSem = Math.max(...rows.map((row) => row.sem), 0);
  const latestSemRows = rows.filter((row) => row.sem === latestSem);
  const strongest = [...rows].sort((a, b) => b.mark - a.mark)[0] || null;
  const weakest = [...rows].sort((a, b) => a.mark - b.mark)[0] || null;
  const subjectAverages = Object.values(
    rows.reduce((acc, row) => {
      if (!acc[row.subjectName]) {
        acc[row.subjectName] = { subjectName: row.subjectName, category: row.category, attempts: 0, totalMarks: 0, credits: row.credits };
      }
      acc[row.subjectName].attempts += 1;
      acc[row.subjectName].totalMarks += row.mark;
      return acc;
    }, {})
  )
    .map((item) => ({ ...item, averageMark: round(item.totalMarks / item.attempts) }))
    .sort((a, b) => b.averageMark - a.averageMark);

  return {
    latestSem,
    strongest,
    weakest,
    latestSemRows,
    subjectAverages,
    theoryAverage: rows.filter((row) => row.category === "THEORY").length
      ? round(rows.filter((row) => row.category === "THEORY").reduce((sum, row) => sum + row.mark, 0) / rows.filter((row) => row.category === "THEORY").length)
      : 0,
    practicalAverage: rows.filter((row) => row.category === "PRACTICAL").length
      ? round(rows.filter((row) => row.category === "PRACTICAL").reduce((sum, row) => sum + row.mark, 0) / rows.filter((row) => row.category === "PRACTICAL").length)
      : 0,
  };
}

export function buildCgpaRanking(store, dept) {
  return store.students
    .map((student) => {
      const latest = getLatestAcademic(store, student.roll);
      if (!latest) return null;
      return { roll: student.roll, name: student.name, dept: student.dept, sem: latest.sem, cgpa: latest.cgpa, attendance: student.attendance };
    })
    .filter(Boolean)
    .filter((row) => !dept || row.dept === dept)
    .sort((a, b) => b.cgpa - a.cgpa || b.attendance - a.attendance || a.roll.localeCompare(b.roll));
}

export function buildSgpaRanking(store, sem, dept) {
  return store.students
    .map((student) => {
      const academic = store.academics.find((row) => row.roll === student.roll && row.sem === sem);
      if (!academic) return null;
      return { roll: student.roll, name: student.name, dept: student.dept, sem, sgpa: academic.sgpa, attendance: academic.attendance };
    })
    .filter(Boolean)
    .filter((row) => !dept || row.dept === dept)
    .sort((a, b) => b.sgpa - a.sgpa || b.attendance - a.attendance || a.roll.localeCompare(b.roll));
}

export function buildPsRanking(store, skill, level, dept) {
  return store.students
    .map((student) => {
      const ps = store.psResults.find((row) => row.roll === student.roll && row.skill === skill && (level === null || row.level === level));
      if (!ps) return null;
      return { roll: student.roll, name: student.name, dept: student.dept, skill: ps.skill, level: ps.level, points: ps.points, attempts: ps.attempts, status: ps.status, date: ps.date };
    })
    .filter(Boolean)
    .filter((row) => !dept || row.dept === dept)
    .sort((a, b) => b.points - a.points || a.attempts - b.attempts || a.roll.localeCompare(b.roll));
}

function getRankBundle(rows, roll, dept) {
  const meIndex = rows.findIndex((row) => row.roll === roll);
  const meRow = meIndex >= 0 ? rows[meIndex] : null;
  const deptRows = rows.filter((row) => row.dept === dept);
  const deptIndex = deptRows.findIndex((row) => row.roll === roll);
  return { meRow, myOverallRank: meIndex >= 0 ? meIndex + 1 : null, myDeptRank: deptIndex >= 0 ? deptIndex + 1 : null, deptRows };
}

export function getBenchmarkPayload(store, roll) {
  const me = getStudentByRoll(store, roll);
  const rows = buildCgpaRanking(store);
  const { meRow, myOverallRank, myDeptRank, deptRows } = getRankBundle(rows, roll, me.dept);
  const overallAvg = rows.length ? round(rows.reduce((sum, row) => sum + row.cgpa, 0) / rows.length) : null;
  const deptAvg = deptRows.length ? round(deptRows.reduce((sum, row) => sum + row.cgpa, 0) / deptRows.length) : null;
  return { ok: true, me, my: meRow ? { sem: meRow.sem, cgpa: meRow.cgpa, overallRank: myOverallRank, overallTotal: rows.length, deptRank: myDeptRank, deptTotal: deptRows.length } : { sem: null, cgpa: null, overallRank: null, overallTotal: rows.length, deptRank: null, deptTotal: deptRows.length }, overall: { topper: rows[0] || null, averageCgpa: overallAvg }, department: { dept: me.dept, topper: deptRows[0] || null, averageCgpa: deptAvg }, compare: { top5Overall: rows.slice(0, 5), top5Dept: deptRows.slice(0, 5) } };
}

export function getSgpaBenchmarkPayload(store, roll, sem) {
  const me = getStudentByRoll(store, roll);
  const rows = buildSgpaRanking(store, sem);
  const { meRow, myOverallRank, myDeptRank, deptRows } = getRankBundle(rows, roll, me.dept);
  const overallAvg = rows.length ? round(rows.reduce((sum, row) => sum + row.sgpa, 0) / rows.length) : null;
  const deptAvg = deptRows.length ? round(deptRows.reduce((sum, row) => sum + row.sgpa, 0) / deptRows.length) : null;
  return { ok: true, me, my: meRow ? { sem, sgpa: meRow.sgpa, overallRank: myOverallRank, overallTotal: rows.length, deptRank: myDeptRank, deptTotal: deptRows.length } : { sem, sgpa: null, overallRank: null, overallTotal: rows.length, deptRank: null, deptTotal: deptRows.length }, overall: { topper: rows[0] || null, averageSgpa: overallAvg }, department: { dept: me.dept, topper: deptRows[0] || null, averageSgpa: deptAvg }, compare: { top5Overall: rows.slice(0, 5), top5Dept: deptRows.slice(0, 5) } };
}

export function getPsBenchmarkPayload(store, roll, skill, level) {
  const me = getStudentByRoll(store, roll);
  const rows = buildPsRanking(store, skill, level);
  const { meRow, myOverallRank, myDeptRank, deptRows } = getRankBundle(rows, roll, me.dept);
  const overallAvg = rows.length ? round(rows.reduce((sum, row) => sum + row.points, 0) / rows.length) : null;
  const deptAvg = deptRows.length ? round(deptRows.reduce((sum, row) => sum + row.points, 0) / deptRows.length) : null;
  return { ok: true, me, my: meRow ? { skill, level, points: meRow.points, attempts: meRow.attempts, status: meRow.status, overallRank: myOverallRank, overallTotal: rows.length, deptRank: myDeptRank, deptTotal: deptRows.length } : { skill, level, points: null, attempts: null, status: null, overallRank: null, overallTotal: rows.length, deptRank: null, deptTotal: deptRows.length }, overall: { topper: rows[0] || null, averagePoints: overallAvg }, department: { dept: me.dept, topper: deptRows[0] || null, averagePoints: deptAvg }, compare: { top5Overall: rows.slice(0, 5), top5Dept: deptRows.slice(0, 5) } };
}

export function getStudentRecommendations(store, roll) {
  const summary = getStudentSummary(store, roll);
  const student = getStudentByRoll(store, roll);
  const ps = getPsRows(store, roll);
  const subjects = getSubjectAnalytics(store, roll);
  const weakSkill = [...ps].sort((a, b) => a.points - b.points)[0];
  const recommendations = [];

  if (summary.attendance < 85) {
    recommendations.push({ title: "Recover attendance momentum", detail: "Your attendance is below the healthy benchmark. Aim for 90%+ in the next review cycle.", priority: "high" });
  }
  if (summary.latestCgpa < student.targetCgpa) {
    recommendations.push({ title: "Close the target CGPA gap", detail: `You are ${round(student.targetCgpa - summary.latestCgpa)} below your target. Focus on lab-heavy subjects first.`, priority: "medium" });
  }
  if (subjects.weakest) {
    recommendations.push({ title: `Revise ${subjects.weakest.subjectName}`, detail: `This is currently your weakest subject at ${subjects.weakest.mark}. Schedule two focused revisions this week.`, priority: "medium" });
  }
  if (weakSkill) {
    recommendations.push({ title: `Strengthen ${weakSkill.skill}`, detail: `Current score is ${weakSkill.points}. A focused 2-week sprint can improve your benchmark standing quickly.`, priority: "medium" });
  }
  recommendations.push({ title: "Build placement-ready proof", detail: `Your current career lane is ${student.placementTrack}. Add one mini project and one certification this month.`, priority: "low" });
  return recommendations;
}

export function getAdminOverview(store) {
  const deptMap = new Map();
  const allRankings = buildCgpaRanking(store);
  for (const student of store.students) {
    const latest = getLatestAcademic(store, student.roll);
    const ps = getPsRows(store, student.roll);
    const entry = deptMap.get(student.dept) || { dept: student.dept, studentCount: 0, avgCgpa: 0, avgAttendance: 0, totalPsPoints: 0, riskCount: 0 };
    entry.studentCount += 1;
    entry.avgCgpa += latest?.cgpa || 0;
    entry.avgAttendance += student.attendance || 0;
    entry.totalPsPoints += ps.reduce((sum, row) => sum + row.points, 0);
    if ((latest?.cgpa || 0) < 8 || (student.attendance || 0) < 85) entry.riskCount += 1;
    deptMap.set(student.dept, entry);
  }
  const deptStats = [...deptMap.values()].map((entry) => ({ ...entry, avgCgpa: round(entry.avgCgpa / entry.studentCount), avgAttendance: round(entry.avgAttendance / entry.studentCount), avgPsPoints: round(entry.totalPsPoints / entry.studentCount) })).sort((a, b) => b.avgCgpa - a.avgCgpa);
  const watchlist = store.students.map((student) => {
    const latest = getLatestAcademic(store, student.roll);
    const summary = getStudentSummary(store, student.roll);
    return { roll: student.roll, name: student.name, dept: student.dept, cgpa: latest?.cgpa || 0, attendance: student.attendance, readinessScore: summary.readinessScore, riskLabel: latest?.cgpa < 7.8 || student.attendance < 82 ? "High" : latest?.cgpa < 8.2 || student.attendance < 86 ? "Medium" : "Stable" };
  }).sort((a, b) => a.readinessScore - b.readinessScore).slice(0, 6);
  const totalStudents = store.students.length;
  const overallAvgCgpa = allRankings.length ? round(allRankings.reduce((sum, row) => sum + row.cgpa, 0) / allRankings.length) : 0;
  const totalPsPoints = store.psResults.reduce((sum, row) => sum + row.points, 0);
  const highRiskCount = watchlist.filter((student) => student.riskLabel === "High").length;
  return { summary: { totalStudents, overallAvgCgpa, totalPsPoints, highRiskCount, topPerformer: allRankings[0] || null }, deptStats, watchlist, announcements: store.announcements, interventions: store.interventions };
}

export function getFacultyOverview(store, dept) {
  const deptStudents = store.students.filter((student) => student.dept === dept);
  const rows = deptStudents.map((student) => {
    const latest = getLatestAcademic(store, student.roll);
    const summary = getStudentSummary(store, student.roll);
    const ps = getPsRows(store, student.roll);
    const subjects = getSubjectAnalytics(store, student.roll);
    return { roll: student.roll, name: student.name, dept: student.dept, mentor: student.mentor, attendance: student.attendance, latestCgpa: latest?.cgpa || 0, latestSem: latest?.sem || 0, readinessScore: summary.readinessScore, totalPsPoints: summary.totalPsPoints, weakSkill: [...ps].sort((a, b) => a.points - b.points)[0]?.skill || "-", weakSubject: subjects.weakest?.subjectName || "-" };
  });
  const topStudents = [...rows].sort((a, b) => b.latestCgpa - a.latestCgpa).slice(0, 5);
  const supportNeeded = [...rows].sort((a, b) => a.readinessScore - b.readinessScore).slice(0, 5);
  return { dept, summary: { studentCount: rows.length, avgCgpa: rows.length ? round(rows.reduce((sum, row) => sum + row.latestCgpa, 0) / rows.length) : 0, avgAttendance: rows.length ? round(rows.reduce((sum, row) => sum + row.attendance, 0) / rows.length) : 0, avgReadiness: rows.length ? round(rows.reduce((sum, row) => sum + row.readinessScore, 0) / rows.length) : 0 }, topStudents, supportNeeded, roster: rows.sort((a, b) => b.latestCgpa - a.latestCgpa), interventions: store.interventions.filter((item) => getStudentByRoll(store, item.roll)?.dept === dept) };
}
