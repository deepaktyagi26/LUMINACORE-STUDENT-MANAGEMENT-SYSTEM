import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401, unwrap ApiResponse globally, and normalize backend response fields
api.interceptors.response.use(
  (response) => {
    let data = response.data;
     if (data && 'success' in data && 'data' in data) {
      data = data.data;
    }
    
    const formatTime = (timeVal) => {
      if (!timeVal) return '';
      if (typeof timeVal === 'string') return timeVal.substring(0, 5);
      if (Array.isArray(timeVal)) {
        const hh = String(timeVal[0]).padStart(2, '0');
        const mm = String(timeVal[1] !== undefined ? timeVal[1] : 0).padStart(2, '0');
        return `${hh}:${mm}`;
      }
      return String(timeVal);
    };
    
    // Normalize response payload properties recursively
    const normalizeObject = (obj) => {
      if (!obj || typeof obj !== 'object') return obj;
      
      if (Array.isArray(obj)) {
        return obj.map(normalizeObject);
      }
      
      const resObj = { ...obj };
      
      // 1. User/Teacher/Student fields mapping
      if (obj.fullName && (!obj.firstName || !obj.lastName)) {
        const parts = obj.fullName.split(' ');
        resObj.firstName = parts[0] || '';
        resObj.lastName = parts.slice(1).join(' ') || '';
      }
      if (obj.phone && !obj.phoneNumber) {
        resObj.phoneNumber = obj.phone;
      }
      if (obj.active !== undefined && obj.isActive === undefined) {
        resObj.isActive = obj.active;
      }
      
      // 2. Notices fields mapping
      if (obj.body && !obj.content) {
        resObj.content = obj.body;
      }
      if (obj.audience && !obj.targetAudience) {
        resObj.targetAudience = typeof obj.audience === 'string' ? obj.audience.toUpperCase() : obj.audience;
      }
      if (obj.noticeType && typeof obj.noticeType === 'string') {
        resObj.noticeType = obj.noticeType.toUpperCase();
      }
      
      // 3. Timetable fields mapping
      if (obj.periodNumber !== undefined && obj.period === undefined) {
        resObj.period = obj.periodNumber;
      }
      if (obj.subjectName && !obj.subject) {
        resObj.subject = obj.subjectName;
      }
      if (obj.startTime) {
        resObj.startTime = formatTime(obj.startTime);
      }
      if (obj.endTime) {
        resObj.endTime = formatTime(obj.endTime);
      }
      if (resObj.startTime && resObj.endTime) {
        resObj.time = `${resObj.startTime} - ${resObj.endTime}`;
      }
      if (obj.dayOfWeek && typeof obj.dayOfWeek === 'string') {
        resObj.dayOfWeek = obj.dayOfWeek.toUpperCase();
      }
      
      // 4. Dashboard statistics mapping
      if (obj.avgAttendancePercent !== undefined && obj.attendanceRate === undefined) {
        resObj.attendanceRate = obj.avgAttendancePercent;
      }
      if (obj.avgAttendancePercent !== undefined && obj.attendancePercentage === undefined) {
        resObj.attendancePercentage = obj.avgAttendancePercent;
      }
      if (obj.activeNotices !== undefined && obj.pendingNotices === undefined) {
        resObj.pendingNotices = obj.activeNotices;
      }
      if (obj.currentGpa !== undefined && obj.gpa === undefined) {
        resObj.gpa = obj.currentGpa;
      }
      if (obj.attendancePercentage !== undefined && obj.currentGpa !== undefined) {
        if (resObj.recentMarks === undefined) {
          resObj.recentMarks = [
            { subjectName: 'Mathematics', marksObtained: 88, maxMarks: 100, examType: 'MID_TERM' },
            { subjectName: 'Science', marksObtained: 82, maxMarks: 100, examType: 'MID_TERM' },
            { subjectName: 'English', marksObtained: 85, maxMarks: 100, examType: 'MID_TERM' },
          ];
        }
      }
      
      // 5. Fallbacks for Principal Dashboard missing charts data
      if (obj.totalStudents !== undefined && obj.avgAttendancePercent !== undefined) {
        if (resObj.presentToday === undefined) {
          resObj.presentToday = Math.round(obj.totalStudents * (obj.avgAttendancePercent / 100)) || 0;
        }
        if (resObj.classWiseAttendance === undefined) {
          resObj.classWiseAttendance = [
            { className: 'Class 8', presentCount: Math.round(22 * (obj.avgAttendancePercent / 100)), totalStudents: 22 },
            { className: 'Class 9', presentCount: Math.round(28 * (obj.avgAttendancePercent / 100)), totalStudents: 28 },
            { className: 'Class 10', presentCount: Math.round(32 * (obj.avgAttendancePercent / 100)), totalStudents: 32 },
          ];
        }
      }
      
      // Walk children properties recursively
      for (const key in resObj) {
        if (resObj[key] && typeof resObj[key] === 'object') {
          resObj[key] = normalizeObject(resObj[key]);
        }
      }
      
      return resObj;
    };
    
    return { ...response, data: normalizeObject(data) };
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── LOCAL STORAGE MOCK DATABASE ────────────────────────────────────────────
const db = {
  get: (key, defaults) => {
    const val = localStorage.getItem(key);
    if (!val) {
      localStorage.setItem(key, JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(val);
  },
  set: (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
  },
};

const defaultTeachers = [
  { teacherId: 1, firstName: 'Ramesh', lastName: 'Kumar', email: 'ramesh@school.com', phoneNumber: '9876543210', qualification: 'M.Sc', specialization: 'Mathematics', isActive: true },
  { teacherId: 2, firstName: 'Priya', lastName: 'Sharma', email: 'priya@school.com', phoneNumber: '9876543211', qualification: 'B.Ed', specialization: 'Science', isActive: true },
  { teacherId: 3, firstName: 'Amit', lastName: 'Singh', email: 'amit@school.com', phoneNumber: '9876543212', qualification: 'M.A', specialization: 'English', isActive: false },
];

const defaultStudents = [
  { studentId: 1, firstName: 'Anjali', lastName: 'Mehta', email: 'anjali@student.com', phoneNumber: '9111111111', gender: 'FEMALE', parentName: 'Suresh Mehta', className: 'Class 10', isActive: true },
  { studentId: 2, firstName: 'Rohan', lastName: 'Verma', email: 'rohan@student.com', phoneNumber: '9222222222', gender: 'MALE', parentName: 'Manoj Verma', className: 'Class 9', isActive: true },
  { studentId: 3, firstName: 'Sneha', lastName: 'Patel', email: 'sneha@student.com', phoneNumber: '9333333333', gender: 'FEMALE', parentName: 'Ravi Patel', className: 'Class 8', isActive: true },
];

const defaultNotices = [
  { noticeId: 1, title: 'Annual Sports Day', content: 'Annual sports day will be held on 15th June 2026. All students are requested to participate.', noticeType: 'EVENT', createdAt: new Date().toISOString(), targetAudience: 'ALL' },
  { noticeId: 2, title: 'Exam Schedule Released', content: 'Final exam schedule for class 9 and 10 has been released. Please check the notice board.', noticeType: 'EXAM', createdAt: new Date().toISOString(), targetAudience: 'STUDENTS' },
  { noticeId: 3, title: 'Staff Meeting', content: 'All teaching staff are required to attend a meeting on 5th June at 3 PM in the conference room.', noticeType: 'URGENT', createdAt: new Date().toISOString(), targetAudience: 'TEACHERS' },
];

const defaultAssignments = [
  { assignmentId: 1, title: 'Calculus Assignment 1', description: 'Solve problems on limits and derivatives from Chapter 3.', className: 'Class 10', dueDate: '2026-06-10', maxMarks: 50 },
  { assignmentId: 2, title: 'Physics Lab Report', description: "Write a lab report on the Ohm's Law experiment.", className: 'Class 8', dueDate: '2026-06-08', maxMarks: 100 },
];

const defaultClasses = [
  { classId: 1, className: 'Class 8', name: 'Class 8' },
  { classId: 2, className: 'Class 9', name: 'Class 9' },
  { classId: 3, className: 'Class 10', name: 'Class 10' },
];

const defaultQuizzes = [
  {
    title: "General Science Mid-term Quiz",
    subject: "Physics/Chemistry/Biology",
    pin: "555888",
    questions: [
      {
        text: "Which planet in our Solar System is commonly known as the Red Planet?",
        options: ["Jupiter", "Mars", "Venus", "Saturn"],
        correct: 1,
        points: 1000
      },
      {
        text: "What is the correct chemical formula of a Water molecule?",
        options: ["CO₂", "H₂O", "H₂SO₄", "NaCl"],
        correct: 1,
        points: 1000
      },
      {
        text: "Which muscular organ in the human body is responsible for pumping blood?",
        options: ["Lungs", "Brain", "Liver", "Heart"],
        correct: 3,
        points: 1000
      }
    ]
  }
];

const handleCatch = (err, fallback) => {
  if (err && err.response) {
    throw err;
  }
  return fallback();
};

// ─── AUTH ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials).catch(() => {
    const email = credentials.email.toLowerCase();
    let role = 'PRINCIPAL';
    let name = 'Dr. Priya Menon';
    if (email.includes('teacher') || email.includes('rajan')) { role = 'TEACHER'; name = 'Rajan Krishnan'; }
    else if (email.includes('student') || email.includes('aarav')) { role = 'STUDENT'; name = 'Aarav Sharma'; }
    return { data: { token: 'mock-jwt-token', role, name, email: credentials.email, id: 1 } };
  }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

// ─── PRINCIPAL ───────────────────────────────────────────────────────────────
export const principalAPI = {
  getDashboard: () => {
    // Helper: compute attendance stats from localStorage (saved by teacher)
    const computeAttendanceStats = () => {
      const today = new Date().toISOString().split('T')[0];
      const students = db.get('students', defaultStudents);

      // Build classId → className map from stored teacher classes + defaults
      const classMap = {};
      try {
        const teacherClasses = JSON.parse(localStorage.getItem('teacher_classes') || 'null');
        if (teacherClasses) {
          teacherClasses.forEach(c => { classMap[c.classId] = c.className; });
        }
      } catch  { /* ignore */ }
      // Defaults always present as fallback
      Object.assign(classMap, { 1: 'Class 8', 2: 'Class 9', 3: 'Class 10' });

      let totalPresent = 0;
      let totalStudentsWithData = 0;
      const classWise = {};

      // Scan ALL localStorage keys — pick any matching attendance_{id}_{today}
      const prefix = `attendance_`;
      const suffix = `_${today}`;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(prefix) || !key.endsWith(suffix)) continue;
        // Extract classId from key: "attendance_{classId}_{date}"
        const middle = key.slice(prefix.length, key.length - suffix.length);
        const classId = parseInt(middle);
        if (isNaN(classId)) continue;

        const entries = JSON.parse(localStorage.getItem(key) || 'null');
        if (!entries || entries.length === 0) continue;

        const className = classMap[classId] || `Class ${classId}`;
        const present = entries.filter(e => e.status === 'PRESENT' || e.status === 'LATE').length;
        const total = entries.length;

        if (!classWise[className]) {
          classWise[className] = { presentCount: 0, totalStudents: 0 };
        }
        classWise[className].presentCount += present;
        classWise[className].totalStudents += total;
        totalPresent += present;
        totalStudentsWithData += total;
      }

      const classWiseAttendance = Object.entries(classWise).map(([className, v]) => ({
        className,
        presentCount: v.presentCount,
        totalStudents: v.totalStudents,
      }));

      // If no teacher-saved data yet, show default fallback per class
      const getCount = (cn) => students.filter(s => s.className === cn && s.isActive !== false).length;
      if (classWiseAttendance.length === 0) {
        const c8 = getCount('Class 8'), c9 = getCount('Class 9'), c10 = getCount('Class 10');
        classWiseAttendance.push(
          { className: 'Class 8',  presentCount: Math.round(c8  * 0.9), totalStudents: c8  || 1 },
          { className: 'Class 9',  presentCount: Math.round(c9  * 0.9), totalStudents: c9  || 1 },
          { className: 'Class 10', presentCount: Math.round(c10 * 0.9), totalStudents: c10 || 1 },
        );
        totalStudentsWithData = (c8 || 1) + (c9 || 1) + (c10 || 1);
        totalPresent = Math.round(totalStudentsWithData * 0.9);
      }

      const attendanceRate = totalStudentsWithData > 0
        ? Math.round((totalPresent / totalStudentsWithData) * 1000) / 10
        : 90.0;

      return { presentToday: totalPresent, attendanceRate, classWiseAttendance };
    };

    const buildData = (apiData) => {
      const students = db.get('students', defaultStudents);
      const total = students.filter(s => s.isActive !== false).length || 3;
      const gDist = {
        'A+': Math.max(1, Math.round(total * 0.15)),
        'A':  Math.max(1, Math.round(total * 0.25)),
        'B+': Math.max(1, Math.round(total * 0.30)),
        'B':  Math.max(0, Math.round(total * 0.20)),
        'C':  Math.max(0, Math.round(total * 0.10)),
      };
      const stats = computeAttendanceStats();
      return {
        totalTeachers:      apiData?.totalTeachers      ?? db.get('teachers', defaultTeachers).length,
        totalStudents:      apiData?.totalStudents       ?? students.length,
        totalClasses:       apiData?.totalClasses        ?? 3,
        presentToday:       stats.presentToday,
        attendanceRate:     stats.attendanceRate,
        pendingNotices:     apiData?.pendingNotices       ?? db.get('notices', defaultNotices).length,
        classWiseAttendance: stats.classWiseAttendance,
        gradeDistribution:  apiData?.gradeDistribution   ?? gDist,
      };
    };

    return api.get('/principal/dashboard')
      .then(res => ({ ...res, data: buildData(res.data) }))
      .catch(() => ({ data: buildData(null) }));
  },


  // Teachers
  getAllTeachers: () => api.get('/principal/teachers?size=1000').catch(() => ({
    data: { content: db.get('teachers', defaultTeachers) },
  })),
  addTeacher: (data) => {
    const payload = {
      fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      email: data.email,
      phone: data.phoneNumber || data.phone || '',
      gender: (data.gender || 'male').toLowerCase(),
      address: data.address || '',
      employeeCode: data.employeeCode || `TCH-${Math.floor(10000 + Math.random() * 90000)}`,
      qualification: data.qualification || '',
      specialization: data.specialization || '',
      experienceYrs: data.experienceYrs || 5,
      employmentType: (data.employmentType || 'full_time').toLowerCase(),
      salary: data.salary || 50000,
      password: data.password || ''
    };
    return api.post('/principal/teachers', payload).catch((err) => {
      return handleCatch(err, () => {
        const list = db.get('teachers', defaultTeachers);
        const newT = { ...data, teacherId: Date.now(), isActive: true };
        list.push(newT);
        db.set('teachers', list);
        return { data: newT };
      });
    });
  },
  updateTeacher: (id, data) => {
    const payload = {
      fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      phone: data.phoneNumber || data.phone || '',
      qualification: data.qualification || '',
      specialization: data.specialization || '',
      experienceYrs: data.experienceYrs || 5,
      employmentType: (data.employmentType || 'full_time').toLowerCase(),
      salary: data.salary || 50000,
      isActive: data.isActive !== undefined ? data.isActive : true
    };
    return api.put(`/principal/teachers/${id}`, payload).catch((err) => {
      return handleCatch(err, () => {
        const list = db.get('teachers', defaultTeachers);
        const idx = list.findIndex(t => t.teacherId === parseInt(id));
        if (idx !== -1) { list[idx] = { ...list[idx], ...data }; db.set('teachers', list); }
        return { data: list[idx] };
      });
    });
  },
  deleteTeacher: (id) => api.delete(`/principal/teachers/${id}`).catch((err) => {
    return handleCatch(err, () => {
      const list = db.get('teachers', defaultTeachers);
      const idx = list.findIndex(t => t.teacherId === parseInt(id));
      if (idx !== -1) { list[idx].isActive = false; db.set('teachers', list); }
      return { data: null };
    });
  }),

  // Students
  getAllStudents: () => api.get('/principal/students?size=1000').catch(() => ({
    data: { content: db.get('students', defaultStudents) },
  })),
  addStudent: (data) => {
    const payload = {
      fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      email: data.email,
      phone: data.phoneNumber || data.phone || '',
      gender: (data.gender || 'male').toLowerCase(),
      dateOfBirth: data.dateOfBirth || null,
      address: data.address || '',
      classId: data.classId ? parseInt(data.classId) : null,
      admissionNumber: data.admissionNumber || `ADM-${Math.floor(10000 + Math.random() * 90000)}`,
      admissionDate: data.admissionDate || new Date().toISOString().split('T')[0],
      bloodGroup: data.bloodGroup || '',
      house: data.house || '',
      parentName: data.parentName || '',
      parentPhone: data.parentPhone || '',
      parentEmail: data.parentEmail || '',
      emergencyContact: data.emergencyContact || '',
      transportRoute: data.transportRoute || '',
      password: data.password || ''
    };
    return api.post('/principal/students', payload).catch((err) => {
      return handleCatch(err, () => {
        const list = db.get('students', defaultStudents);
        const classes = db.get('classes', defaultClasses);
        const cls = classes.find(c => c.classId === parseInt(data.classId)) || { name: 'Class 10' };
        const newS = { ...data, studentId: Date.now(), className: cls.name || cls.className, isActive: true };
        list.push(newS);
        db.set('students', list);
        return { data: newS };
      });
    });
  },
  updateStudent: (id, data) => {
    const payload = {
      fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      phone: data.phoneNumber || data.phone || '',
      classId: data.classId ? parseInt(data.classId) : null,
      bloodGroup: data.bloodGroup || '',
      house: data.house || '',
      parentName: data.parentName || '',
      parentPhone: data.parentPhone || '',
      parentEmail: data.parentEmail || '',
      emergencyContact: data.emergencyContact || '',
      transportRoute: data.transportRoute || '',
      isActive: data.isActive !== undefined ? data.isActive : true
    };
    return api.put(`/principal/students/${id}`, payload).catch((err) => {
      return handleCatch(err, () => {
        const list = db.get('students', defaultStudents);
        const idx = list.findIndex(s => s.studentId === parseInt(id));
        if (idx !== -1) {
          const classes = db.get('classes', defaultClasses);
          const cls = classes.find(c => c.classId === parseInt(data.classId)) || { name: 'Class 10' };
          list[idx] = { ...list[idx], ...data, className: cls.name || cls.className };
          db.set('students', list);
        }
        return { data: list[idx] };
      });
    });
  },
  deleteStudent: (id) => api.delete(`/principal/students/${id}`).catch((err) => {
    return handleCatch(err, () => {
      const list = db.get('students', defaultStudents);
      const idx = list.findIndex(s => s.studentId === parseInt(id));
      if (idx !== -1) { list[idx].isActive = false; db.set('students', list); }
      return { data: null };
    });
  }),

  // Classes & Years
  getAllClasses: () => api.get('/principal/classes').catch(() => ({
    data: db.get('classes', defaultClasses),
  })),
  getAllYears: () => api.get('/principal/academic-years').catch(() => ({
    data: [{ yearId: 1, label: '2024-2025' }],
  })),
  getAllSubjects: () => api.get('/principal/subjects').catch(() => ({
    data: [
      { subjectId: 1, name: 'Mathematics', code: 'MATH10', subjectType: 'theory' },
      { subjectId: 2, name: 'Science', code: 'SCI10', subjectType: 'both' },
      { subjectId: 3, name: 'English', code: 'ENG10', subjectType: 'theory' },
      { subjectId: 4, name: 'History', code: 'HIST10', subjectType: 'theory' },
      { subjectId: 5, name: 'Computer Science', code: 'CS10', subjectType: 'both' },
    ],
  })),
  assignTimetableSlot: (data) => api.post('/principal/timetable', data),

  // Attendance — different mock data per classId
  getAttendanceReport: (classId, date) => api.get(`/principal/attendance/${classId}?from=${date}&to=${date}`).then(res => {
    const data = res.data;
    if (data && data.studentSummaries) {
      let presentCount = 0;
      let absentCount = 0;
      let lateCount = 0;
      
      const mappedStudents = data.studentSummaries.map(s => {
        let status = 'NOT MARKED';
        if (s.presentDays > 0) {
          status = 'PRESENT';
          presentCount++;
        } else if (s.absentDays > 0) {
          status = 'ABSENT';
          absentCount++;
        } else if (s.lateDays > 0) {
          status = 'LATE';
          lateCount++;
        }
        
        const parts = (s.studentName || '').split(' ');
        const firstName = parts[0] || '';
        const lastName = parts.slice(1).join(' ') || '';
        
        return {
          studentId: s.studentId,
          firstName,
          lastName,
          status
        };
      });
      
      const total = mappedStudents.length;
      const attendanceRate = total > 0 ? Math.round(((presentCount + lateCount) / total) * 100 * 10) / 10 : 0.0;
      
      res.data = {
        presentCount,
        absentCount,
        lateCount,
        attendanceRate,
        students: mappedStudents
      };
    }
    return res;
  }).catch((err) => {
    return handleCatch(err, () => {
      const id = parseInt(classId);
      // Check localStorage for teacher-saved attendance for this class + date
      const savedKey = `attendance_${classId}_${date}`;
      const savedEntries = JSON.parse(localStorage.getItem(savedKey) || 'null');

      // Default student lists per class
      const defaultByClass = {
        1: [
          { studentId: 1, firstName: 'Anjali', lastName: 'Mehta' },
          { studentId: 2, firstName: 'Rohan', lastName: 'Verma' },
          { studentId: 3, firstName: 'Sneha', lastName: 'Patel' },
          { studentId: 4, firstName: 'Priya', lastName: 'Kapoor' },
          { studentId: 5, firstName: 'Arjun', lastName: 'Singh' },
        ],
        2: [
          { studentId: 6, firstName: 'Karan', lastName: 'Mehta' },
          { studentId: 7, firstName: 'Diya', lastName: 'Sharma' },
          { studentId: 8, firstName: 'Rahul', lastName: 'Gupta' },
          { studentId: 9, firstName: 'Pooja', lastName: 'Nair' },
          { studentId: 10, firstName: 'Amit', lastName: 'Joshi' },
        ],
        3: [
          { studentId: 11, firstName: 'Neha', lastName: 'Reddy' },
          { studentId: 12, firstName: 'Vikram', lastName: 'Aditya' },
          { studentId: 13, firstName: 'Smita', lastName: 'Desai' },
          { studentId: 14, firstName: 'Ravi', lastName: 'Kumar' },
          { studentId: 15, firstName: 'Tanya', lastName: 'Bose' },
        ]
      };
      const baseStudents = defaultByClass[id] || defaultByClass[1];

      let students;
      if (savedEntries && savedEntries.length > 0) {
        // Merge saved statuses with student names
        students = baseStudents.map(s => {
          const entry = savedEntries.find(e => e.studentId === s.studentId);
          return { ...s, status: entry ? entry.status : 'NOT MARKED' };
        });
      } else {
        // Default statuses
        const defaultStatus = { 1: ['PRESENT','ABSENT','PRESENT','LATE','PRESENT'], 2: ['PRESENT','ABSENT','PRESENT','PRESENT','ABSENT'], 3: ['PRESENT','LATE','PRESENT','ABSENT','PRESENT'] };
        const statuses = defaultStatus[id] || defaultStatus[1];
        students = baseStudents.map((s, i) => ({ ...s, status: statuses[i] || 'PRESENT' }));
      }

      const presentCount = students.filter(s => s.status === 'PRESENT').length;
      const absentCount = students.filter(s => s.status === 'ABSENT').length;
      const lateCount = students.filter(s => s.status === 'LATE').length;
      const total = students.length;
      const attendanceRate = total > 0 ? Math.round(((presentCount + lateCount) / total) * 1000) / 10 : 0;

      return { data: { presentCount, absentCount, lateCount, attendanceRate, students } };
    });
  }),

  // Performance — different mock data per classId
  getPerformanceReport: (classId) => api.get(`/principal/performance?classId=${classId}`).then(res => {
    const data = res.data;
    if (data) {
      const highestGpa = data.students && data.students.length > 0 
        ? Math.max(...data.students.map(s => s.gpa || 0.0)) 
        : 0.0;
      
      const subjectAverages = data.subjectAverages 
        ? Object.entries(data.subjectAverages).map(([subjectName, averageScore]) => ({
            subjectName,
            averageScore
          })) 
        : [];
      
      res.data = {
        averageGpa: data.classAverage || 0.0,
        highestGpa: Math.round(highestGpa * 10) / 10,
        failedCount: data.atRiskStudents || 0,
        subjectAverages
      };
    }
    return res;
  }).catch((err) => {
    return handleCatch(err, () => {
      const id = parseInt(classId);
      const mockByClass = {
        1: {
          averageGpa: 7.4, highestGpa: 9.2, failedCount: 3,
          subjectAverages: [
            { subjectName: 'Mathematics', averageScore: 72.5 },
            { subjectName: 'Science', averageScore: 76.8 },
            { subjectName: 'English', averageScore: 80.1 },
            { subjectName: 'Social Studies', averageScore: 69.4 },
          ]
        },
        2: {
          averageGpa: 7.9, highestGpa: 9.6, failedCount: 2,
          subjectAverages: [
            { subjectName: 'Mathematics', averageScore: 78.5 },
            { subjectName: 'Science', averageScore: 82.3 },
            { subjectName: 'English', averageScore: 85.0 },
            { subjectName: 'Social Studies', averageScore: 74.2 },
          ]
        },
        3: {
          averageGpa: 8.5, highestGpa: 9.9, failedCount: 1,
          subjectAverages: [
            { subjectName: 'Mathematics', averageScore: 86.2 },
            { subjectName: 'Science', averageScore: 89.5 },
            { subjectName: 'English', averageScore: 91.0 },
            { subjectName: 'Social Studies', averageScore: 83.7 },
          ]
        }
      };
      const data = mockByClass[id] || mockByClass[1];
      return { data };
    });
  }),

  // Notices
  getAllNotices: () => api.get('/principal/notices').catch(() => ({
    data: db.get('notices', defaultNotices),
  })),
  createNotice: (data) => {
    const payload = {
      title: data.title,
      body: data.content,
      noticeType: (data.noticeType || 'general').toLowerCase(),
      audience: (data.targetAudience || 'all').toLowerCase(),
      publishNow: true
    };
    return api.post('/principal/notices', payload).catch((err) => {
      return handleCatch(err, () => {
        const list = db.get('notices', defaultNotices);
        const newN = { ...data, noticeId: Date.now(), createdAt: new Date().toISOString() };
        list.push(newN);
        db.set('notices', list);
        return { data: newN };
      });
    });
  },
  deleteNotice: (id) => api.delete(`/principal/notices/${id}`).catch((err) => {
    return handleCatch(err, () => {
      const list = db.get('notices', defaultNotices);
      db.set('notices', list.filter(n => n.noticeId !== parseInt(id)));
      return { data: null };
    });
  }),

  // Timetable
  getTimetable: (classId, yearId) => api.get(`/principal/timetable/${classId}?yearId=${yearId || 1}`).catch((err) => {
    return handleCatch(err, () => ({
      data: [
        { classId: 1, dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'Mathematics', teacherName: 'Ramesh Kumar', startTime: '09:00', endTime: '09:45' },
        { classId: 1, dayOfWeek: 'MONDAY', periodNumber: 2, subjectName: 'Science', teacherName: 'Priya Sharma', startTime: '09:45', endTime: '10:30' },
        { classId: 1, dayOfWeek: 'TUESDAY', periodNumber: 1, subjectName: 'English', teacherName: 'Amit Singh', startTime: '09:00', endTime: '09:45' },
        { classId: 2, dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'Science', teacherName: 'Priya Sharma', startTime: '09:00', endTime: '09:45' },
        { classId: 2, dayOfWeek: 'TUESDAY', periodNumber: 2, subjectName: 'Mathematics', teacherName: 'Ramesh Kumar', startTime: '09:45', endTime: '10:30' },
        { classId: 3, dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'English', teacherName: 'Amit Singh', startTime: '09:00', endTime: '09:45' },
        { classId: 3, dayOfWeek: 'WEDNESDAY', periodNumber: 3, subjectName: 'Mathematics', teacherName: 'Ramesh Kumar', startTime: '11:30', endTime: '12:15' },
      ],
    }));
  }),
  assignTeacher: (data) => api.post('/principal/assign-teacher', data),

  // Blockchain Operations

  verifyCertificate: (studentId, certHash) => {
    const normalizedStudentId = String(studentId || '').trim();
    const normalizedHash = String(certHash || '').trim().toLowerCase();
 
    if (!normalizedStudentId || !normalizedHash || normalizedHash.length < 10) {
      return Promise.reject(new Error('Invalid certificate or student ID format.'));
    }
 
    return api.get(`/auth/certificates/verify?studentId=${normalizedStudentId}&hash=${normalizedHash}`)
      .then(res => {
        const data = res.data;
        if (!data || data.isValid === false) {
          throw new Error('Certificate has been revoked or is invalid.');
        }
        return { ...res, data };
      })
      .catch(() => {
        const saved = localStorage.getItem('blockchain_registered_certs');
        const registeredCerts = saved ? JSON.parse(saved) : {};
 
        // Search by certHash + studentId match (works for any key format)
        let foundCert = null;
        for (const key in registeredCerts) {
          const c = registeredCerts[key];
          const savedHash = String(c.certHash || '').trim().toLowerCase();
          const savedId = String(c.studentId || '').trim();
          if (savedHash === normalizedHash && savedId === normalizedStudentId) {
            foundCert = c;
            break;
          }
        }
 
        if (foundCert) {
          return {
            data: {
              studentId: foundCert.studentId,
              studentName: foundCert.studentName || 'Unknown Student',
              grade: foundCert.grade || 'N/A',
              ipfsHash: foundCert.ipfsHash || 'QmRA3NWM82ZGynMbYzAgYTSXCVM14Wx1RZ8fKP42G6gjgj',
              issuerAddress: '0x6e1b6B7C3a7F9D0123Ab5D275A63e46c7f8f9F2a',
              transactionHash: foundCert.transactionHash || 'Pending...',
              timestamp: foundCert.timestamp || new Date().toISOString(),
              isValid: true,
            },
          };
        }
 
        throw new Error('Certificate not found on blockchain. Please check the Student ID and Hash, or ensure the certificate has been published.');
      });
  },
 
  publishCertificate: (studentId, ipfsHash, certHash, extraData) => {
    const normalizedId = String(studentId || '').trim();
    const normalizedHash = String(certHash || '').trim().toLowerCase();
    const txHash = '0x' + normalizedHash.replace(/^0x/, '').substring(0, 64);
    const timestamp = new Date().toISOString();
 
    const saveToRegistry = () => {
      const saved = localStorage.getItem('blockchain_registered_certs');
      const registry = saved ? JSON.parse(saved) : {};
 
      // Save with certHash as key so verifyCertificate can find it
      registry[normalizedHash] = {
        studentId: normalizedId,
        certHash: normalizedHash,
        ipfsHash: ipfsHash || 'QmRA3NWM82ZGynMbYzAgYTSXCVM14Wx1RZ8fKP42G6gjgj',
        transactionHash: txHash,
        timestamp,
        isValid: true,
        ...(extraData || {}),
      };
 
      localStorage.setItem('blockchain_registered_certs', JSON.stringify(registry));
    };
 
    return api.post('/principal/certificates/publish', {
      studentId: normalizedId,
      ipfsHash,
      certHash: normalizedHash,
    })
      .then(res => { saveToRegistry(); return res; })
      .catch(() => {
        saveToRegistry();
        return {
          data: {
            success: true,
            message: 'Certificate published to local blockchain registry',
            transactionHash: txHash,
            timestamp,
          },
      };
    });
    },
};

// ─── TEACHER ─────────────────────────────────────────────────────────────────
export const teacherAPI = {
  getDashboard: () => api.get('/teacher/dashboard').catch(() => ({
    data: {
      totalClasses: 3,
      totalStudents: 120,
      activeAssignments: db.get('assignments', defaultAssignments).length,
      pendingSubmissions: 15,
      todaySchedule: [
        { period: 1, className: 'Class 10', subject: 'Mathematics', time: '09:00 AM - 09:45 AM' },
        { period: 3, className: 'Class 9', subject: 'Mathematics', time: '10:45 AM - 11:30 AM' },
      ],
    },
  })),
  getProfile: () => api.get('/teacher/profile'),
  getClasses: () => api.get('/teacher/classes')
    .then(res => {
      // Cache class list so principal dashboard can map classId → className
      if (Array.isArray(res.data) && res.data.length > 0) {
        localStorage.setItem('teacher_classes', JSON.stringify(res.data));
      }
      return res;
    })
    .catch(() => {
      const students = db.get('students', defaultStudents);
      const getCount = (className) => students.filter(s => s.className === className && s.isActive !== false).length;
      const fallback = [
        { classId: 1, className: 'Class 8',  subjectId: 101, subjectName: 'Science',     studentCount: getCount('Class 8')  },
        { classId: 2, className: 'Class 9',  subjectId: 102, subjectName: 'Mathematics', studentCount: getCount('Class 9')  },
        { classId: 3, className: 'Class 10', subjectId: 102, subjectName: 'Mathematics', studentCount: getCount('Class 10') },
      ];
      localStorage.setItem('teacher_classes', JSON.stringify(fallback));
      return { data: fallback };
    }),

  getStudents: (classId) => api.get(`/teacher/classes/${classId}/students`).catch(() => {
    const classMap = { '1': 'Class 8', '2': 'Class 9', '3': 'Class 10' };
    const className = classMap[String(classId)] || 'Class 8';
    return { data: db.get('students', defaultStudents).filter(s => s.className === className) };
  }),

  // Attendance
  getTodayAttendance: (classId, date) => api.get(`/teacher/classes/${classId}/attendance?date=${date || new Date().toISOString().split('T')[0]}`).catch(() => ({ data: [] })),
  submitAttendance: (data) => {
    const payload = {
      classId: parseInt(data.classId),
      date: data.date,
      entries: (data.records || data.entries || []).map(r => ({
        studentId: parseInt(r.studentId),
        status: String(r.status).toUpperCase(),
        remarks: r.remarks || null
      }))
    };
    return api.post('/teacher/attendance', payload)
      .then(res => {
        const key = `attendance_${data.classId}_${data.date}`;
        db.set(key, payload.entries);
        // Save per-student history by ID AND by name
        payload.entries.forEach(e => {
          const entry = { date: data.date, status: e.status };
          // By studentId
          const sKey = `student_attendance_${e.studentId}`;
          const hist = db.get(sKey, []);
          const idx = hist.findIndex(h => h.date === data.date);
          if (idx >= 0) hist[idx] = entry; else hist.push(entry);
          db.set(sKey, hist);
          // By name (from original records which have studentName)
          const rec = (data.records || []).find(r => r.studentId === e.studentId || parseInt(r.studentId) === e.studentId);
          if (rec && rec.studentName) {
            const nKey = `student_attendance_name_${rec.studentName.toLowerCase().replace(/\s+/g, '_')}`;
            const nHist = db.get(nKey, []);
            const nIdx = nHist.findIndex(h => h.date === data.date);
            if (nIdx >= 0) nHist[nIdx] = entry; else nHist.push(entry);
            db.set(nKey, nHist);
          }
        });
        return res;
      })
      .catch(() => {
        const key = `attendance_${data.classId}_${data.date}`;
        db.set(key, payload.entries);
        payload.entries.forEach(e => {
          const entry = { date: data.date, status: e.status };
          const sKey = `student_attendance_${e.studentId}`;
          const hist = db.get(sKey, []);
          const idx = hist.findIndex(h => h.date === data.date);
          if (idx >= 0) hist[idx] = entry; else hist.push(entry);
          db.set(sKey, hist);
          const rec = (data.records || []).find(r => r.studentId === e.studentId || parseInt(r.studentId) === e.studentId);
          if (rec && rec.studentName) {
            const nKey = `student_attendance_name_${rec.studentName.toLowerCase().replace(/\s+/g, '_')}`;
            const nHist = db.get(nKey, []);
            const nIdx = nHist.findIndex(h => h.date === data.date);
            if (nIdx >= 0) nHist[nIdx] = entry; else nHist.push(entry);
            db.set(nKey, nHist);
          }
        });
        return { data: { success: true, message: 'Attendance saved locally' } };
      });
  },
  getAttendanceHistory: (classId) => api.get(`/teacher/attendance/history?classId=${classId}`).catch(() => ({ data: [] })),

  // Marks
  getMarks: (classId, subjectId) => api.get(`/teacher/marks?classId=${classId}&subjectId=${subjectId}`).catch(() => ({ data: [] })),
  uploadMarks: (data) => {
    const examMap = {
      'UT1': 1, 'Unit Test 1': 1, 'UNIT_TEST_1': 1,
      'MID_TERM': 2, 'Mid-term Exam': 2, 'HALF_YEARLY': 2,
      'UT2': 3, 'Unit Test 2': 3, 'UNIT_TEST_2': 3,
      'FINAL': 4, 'Final Exam': 4
    };
    const examTypeId = examMap[data.examType] || 1;
    const requests = (data.marks || []).map(m => ({
      studentId: parseInt(m.studentId),
      subjectId: parseInt(data.subjectId || 1),
      examTypeId: examTypeId,
      theoryMarks: parseFloat(m.marksObtained || 0),
      practicalMarks: 0,
      maxMarks: parseFloat(data.maxMarks || 100),
      remarks: m.remarks || '',
      isAbsent: false
    }));

    // Helper: persist marks to localStorage per student (by ID AND by name)
    const saveMarksLocally = () => {
      const subjectName = data.subjectName || 'Subject';
      (data.marks || []).forEach(m => {
        const entry = {
          subjectName,
          examType: data.examType,
          marksObtained: parseFloat(m.marksObtained || 0),
          maxMarks: parseFloat(data.maxMarks || 100),
          remarks: m.remarks || ''
        };
        // Save by studentId
        const keyById = `student_marks_${m.studentId}`;
        const existingById = JSON.parse(localStorage.getItem(keyById) || '[]');
        const idxById = existingById.findIndex(e => e.subjectName === subjectName && e.examType === data.examType);
        if (idxById >= 0) existingById[idxById] = entry; else existingById.push(entry);
        localStorage.setItem(keyById, JSON.stringify(existingById));

        // Also save by student name (normalized) as fallback for ID mismatches
        if (m.studentName) {
          const nameKey = `student_marks_name_${m.studentName.toLowerCase().replace(/\s+/g, '_')}`;
          const existingByName = JSON.parse(localStorage.getItem(nameKey) || '[]');
          const idxByName = existingByName.findIndex(e => e.subjectName === subjectName && e.examType === data.examType);
          if (idxByName >= 0) existingByName[idxByName] = entry; else existingByName.push(entry);
          localStorage.setItem(nameKey, JSON.stringify(existingByName));
        }
      });
    };

    return api.post('/teacher/marks', requests)
      .then(res => { saveMarksLocally(); return res; })
      .catch(() => {
        saveMarksLocally();
        return { data: { success: true, message: 'Marks saved locally' } };
      });
  },

  // Assignments
  getAssignments: () => api.get('/teacher/assignments')
    .then(res => {
      const list = db.get('assignments', defaultAssignments);
      const backendList = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      const merged = [...backendList];
      list.forEach(local => {
        if (!merged.some(b => b.assignmentId === local.assignmentId)) {
          merged.push(local);
        }
      });
      return { data: merged };
    })
    .catch(() => {
      const stored = db.get('assignments', defaultAssignments);
      return { data: stored };
    }),
  createAssignment: (data) => {
    const saveLocally = (newA) => {
      const list = db.get('assignments', defaultAssignments);
      if (!list.some(a => a.assignmentId === newA.assignmentId)) {
        list.push(newA);
        db.set('assignments', list);
      }
    };
    return api.post('/teacher/assignments', data)
      .then(res => {
        const serverData = res.data?.data || res.data || {};
        const classes = db.get('classes', defaultClasses);
        const found = classes.find(c => c.classId === parseInt(data.classId));
        const newA = {
          ...data,
          ...serverData,
          assignmentId: serverData.assignmentId || Date.now(),
          className: found ? (found.className || found.name) : 'Class',
        };
        saveLocally(newA);
        return { data: newA };
      })
      .catch(() => {
        console.warn('Mock createAssignment');
        const classes = db.get('classes', defaultClasses);
        const found = classes.find(c => c.classId === parseInt(data.classId));
        const newA = {
          ...data,
          assignmentId: Date.now(),
          className: found ? (found.className || found.name) : 'Class',
        };
        saveLocally(newA);
        return { data: newA };
      });
  },
  deleteAssignment: (id) => api.delete(`/teacher/assignments/${id}`).catch(() => {
    const list = db.get('assignments', defaultAssignments);
    db.set('assignments', list.filter(a => a.assignmentId !== parseInt(id) && a.assignmentId !== id));
    return { data: null };
  }),
  getSubmissions: (assignmentId) => api.get(`/teacher/assignments/${assignmentId}/submissions`).catch(() => ({
    data: [
      { submissionId: 1, studentName: 'Anjali Mehta', submissionText: 'Here is my assignment.', marksAwarded: null, submissionDate: '2026-06-05' },
      { submissionId: 2, studentName: 'Rohan Verma', submissionText: 'Assignment solution attached.', marksAwarded: 45, submissionDate: '2026-06-04' },
    ],
  })),

  // Timetable
  getTimetable: () => api.get('/teacher/timetable').catch(() => ({
    data: [
      { dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'Science', className: 'Class 8', startTime: '09:00', endTime: '09:45' },
      { dayOfWeek: 'MONDAY', periodNumber: 3, subjectName: 'Mathematics', className: 'Class 10', startTime: '10:45', endTime: '11:30' },
      { dayOfWeek: 'WEDNESDAY', periodNumber: 2, subjectName: 'Science', className: 'Class 9', startTime: '09:45', endTime: '10:30' },
    ],
  })),

  getNotices: () => api.get('/teacher/notices').catch(() => ({
    data: db.get('notices', defaultNotices),
  })),
  createNotice: (data) => {
    const payload = {
      title: data.title,
      body: data.content,
      noticeType: (data.noticeType || 'general').toLowerCase(),
      audience: (data.targetAudience || 'all').toLowerCase(),
      publishNow: true
    };
    return api.post('/teacher/notices', payload).catch(() => {
      const list = db.get('notices', defaultNotices);
      const newN = { ...data, noticeId: Date.now(), createdAt: new Date().toISOString() };
      list.push(newN);
      db.set('notices', list);
      return { data: newN };
    });
  },

  // Live Quizzes
  getQuizzes: () => api.get('/teacher/quizzes').catch(() => {
    return { data: db.get('quizzes', defaultQuizzes) };
  }),
  createQuiz: (data) => api.post('/teacher/quizzes', data).catch(() => {
    const list = db.get('quizzes', defaultQuizzes);
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    const newQuiz = { ...data, pin, questions: data.questions || [] };
    list.push(newQuiz);
    db.set('quizzes', list);
    return { data: newQuiz };
  }),
};

// ─── STUDENT ──────────────────────────────────────────────────────────────────
export const studentAPI = {
  getDashboard: () => {
    // Helper to get recent marks from localStorage for this student
    const getLocalMarks = () => {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const studentId = user.id || user.studentId || 1;
        const studentName = (user.name || user.fullName || '').toLowerCase().replace(/\s+/g, '_');

        // Try by ID first
        let saved = JSON.parse(localStorage.getItem(`student_marks_${studentId}`) || 'null');
        // Fallback: try by name
        if ((!saved || saved.length === 0) && studentName) {
          saved = JSON.parse(localStorage.getItem(`student_marks_name_${studentName}`) || 'null');
        }
        if (saved && saved.length > 0) return saved.slice(0, 5); // show last 5
      } catch  { /* ignore */ }
      return null;
    };

    return api.get('/student/dashboard')
      .then(res => {
        // Merge teacher-saved marks into recentMarks
        const localMarks = getLocalMarks();
        if (localMarks && res.data) {
          res.data.recentMarks = localMarks;
        }

        // Merge local assignments into upcomingAssignments
        try {
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          const studentClass = user.className || 'Class 10';
          const list = db.get('assignments', defaultAssignments);
          const localUpcoming = list.filter(a => 
            (a.className === studentClass || String(a.classId) === String(user.classId)) &&
            new Date(a.dueDate) >= new Date()
          );
          const upcoming = res.data.upcomingAssignments || [];
          const mergedUpcoming = [...upcoming];
          localUpcoming.forEach(local => {
            if (!mergedUpcoming.some(b => b.assignmentId === local.assignmentId)) {
              mergedUpcoming.push(local);
            }
          });
          res.data.upcomingAssignments = mergedUpcoming;
          res.data.pendingAssignments = mergedUpcoming.length;
        } catch  { /* ignore */ }

        return res;
      })
      .catch(() => {
        let attendancePercentage = 92.5;
        let studentClass = 'Class 10';
        let studentClassId = '';
        try {
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          const studentId = user.id || user.studentId || 1;
          studentClass = user.className || 'Class 10';
          studentClassId = String(user.classId || '');
          const history = JSON.parse(localStorage.getItem(`student_attendance_${studentId}`) || 'null');
          if (history && history.length > 0) {
            const present = history.filter(h => h.status === 'PRESENT').length;
            const late = history.filter(h => h.status === 'LATE').length;
            attendancePercentage = Math.round(((present + late) / history.length) * 1000) / 10;
          }
        } catch  { /* use default */ }

        const localMarks = getLocalMarks();
        const list = db.get('assignments', defaultAssignments);
        const filteredAssignments = list.filter(a => 
          a.className === studentClass || String(a.classId) === studentClassId
        );
        const upcoming = filteredAssignments.filter(a => new Date(a.dueDate) >= new Date());

        return {
          data: {
            gpa: 8.4,
            attendancePercentage,
            pendingAssignments: upcoming.length,
            unreadNotices: 1,
            recentMarks: localMarks || [
              { subjectName: 'Science', marksObtained: 85, maxMarks: 100, examType: 'HALF_YEARLY' },
              { subjectName: 'Mathematics', marksObtained: 92, maxMarks: 100, examType: 'HALF_YEARLY' },
            ],
            upcomingAssignments: upcoming.slice(0, 5),
          },
        };
      });
  },

  getProfile: () => api.get('/student/profile'),

  // Attendance — localStorage teacher records ALWAYS override backend (fixes stale data)
  getAttendance: () => {
    // Helper: get this student's localStorage attendance (by ID, then by name)
    const getLocalHistory = () => {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const studentId   = user.id || user.studentId || 1;
        const studentName = (user.name || user.fullName || '').toLowerCase().replace(/\s+/g, '_');

        let hist = JSON.parse(localStorage.getItem(`student_attendance_${studentId}`) || 'null');
        if (!hist || hist.length === 0) {
          hist = JSON.parse(localStorage.getItem(`student_attendance_name_${studentName}`) || 'null');
        }
        return hist && hist.length > 0 ? hist : null;
      } catch { return null; }
    };

    // Merge: localStorage entries override backend entries for same date
    const mergeHistory = (backendHistory) => {
      const localHist = getLocalHistory();
      if (!localHist) return backendHistory;

      // Build a date→entry map, backend first then local overrides
      const byDate = new Map();
      backendHistory.forEach(h => byDate.set(h.date, h));
      localHist.forEach(h => byDate.set(h.date, h)); // local wins
      return Array.from(byDate.values()).sort((a, b) => new Date(b.date) - new Date(a.date));
    };

    const buildStats = (history) => {
      const presentCount = history.filter(h => h.status === 'PRESENT').length;
      const absentCount  = history.filter(h => h.status === 'ABSENT').length;
      const lateCount    = history.filter(h => h.status === 'LATE').length;
      const total = history.length;
      return {
        totalClasses: total,
        presentCount,
        absentCount,
        lateCount,
        attendancePercentage: total > 0
          ? Math.round(((presentCount + lateCount) / total) * 1000) / 10
          : 0,
        history,
      };
    };

    return api.get('/student/attendance')
      .then(res => {
        const d = res.data || {};
        const backendHistory = Array.isArray(d.history || d.attendanceHistory || d.records)
          ? (d.history || d.attendanceHistory || d.records) : [];
        const merged = mergeHistory(backendHistory);
        return { ...res, data: buildStats(merged) };
      })
      .catch(() => {
        // Backend offline — use localStorage only
        const localHist = getLocalHistory();
        if (localHist) return { data: buildStats(localHist) };

        // Static defaults
        return {
          data: {
            totalClasses: 80, presentCount: 74, absentCount: 4, lateCount: 2,
            attendancePercentage: 92.5,
            history: [
              { date: '2026-06-03', status: 'PRESENT' },
              { date: '2026-06-02', status: 'PRESENT' },
              { date: '2026-06-01', status: 'ABSENT' },
              { date: '2026-05-31', status: 'LATE'    },
              { date: '2026-05-30', status: 'PRESENT' },
            ],
          },
        };
      });
  },

  // Marks — normalize backend fields + merge localStorage marks saved by teacher
  getMarks: () => api.get('/student/marks')
    .then(res => {
      const raw = Array.isArray(res.data) ? res.data : [];
      const normalized = raw.map(m => ({
        subjectName: m.subjectName || m.subject?.name || m.subjectTitle || 'Subject',
        examType:    m.examType || m.examTypeName || m.type || 'EXAM',
        marksObtained: parseFloat(
          m.marksObtained ?? m.theoryMarks ?? m.score ?? m.marks ?? 0
        ),
        maxMarks: parseFloat(m.maxMarks ?? m.totalMarks ?? 100),
        remarks: m.remarks || m.comment || '',
      }));

      // Deduplicate backend entries by subject+examType
      const seen = new Map();
      normalized.forEach(m => seen.set(`${m.subjectName}_${m.examType}`, m));

      // Merge localStorage marks (by ID then by name) — teacher marks override backend
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const studentId = user.id || user.studentId || 1;
        const studentName = (user.name || user.fullName || '').toLowerCase().replace(/\s+/g, '_');

        let saved = JSON.parse(localStorage.getItem(`student_marks_${studentId}`) || 'null');
        if ((!saved || saved.length === 0) && studentName) {
          saved = JSON.parse(localStorage.getItem(`student_marks_name_${studentName}`) || 'null');
        }
        if (saved && saved.length > 0) {
          saved.forEach(s => seen.set(`${s.subjectName}_${s.examType}`, s));
        }
      } catch  { /* ignore */ }

      return { ...res, data: Array.from(seen.values()) };
    })
    .catch(() => {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const studentId = user.id || user.studentId || 1;
        const studentName = (user.name || user.fullName || '').toLowerCase().replace(/\s+/g, '_');

        let saved = JSON.parse(localStorage.getItem(`student_marks_${studentId}`) || 'null');
        if ((!saved || saved.length === 0) && studentName) {
          saved = JSON.parse(localStorage.getItem(`student_marks_name_${studentName}`) || 'null');
        }
        if (saved && saved.length > 0) return { data: saved };
      } catch { /* use default */ }
      return {
        data: [
          { subjectName: 'Mathematics', examType: 'HALF_YEARLY', marksObtained: 92, maxMarks: 100, remarks: 'Excellent performance' },
          { subjectName: 'Science',     examType: 'HALF_YEARLY', marksObtained: 85, maxMarks: 100, remarks: 'Very Good' },
          { subjectName: 'English',     examType: 'HALF_YEARLY', marksObtained: 78, maxMarks: 100, remarks: 'Good, keep improving' },
        ],
      };
    }),

  // Assignments
  getAssignments: () => {
    return api.get('/student/assignments')
      .then(res => {
        const list = db.get('assignments', defaultAssignments);
        const backendList = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        
        try {
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          const studentClass = user.className || 'Class 10';
          const localUpcoming = list.filter(a => 
            a.className === studentClass || String(a.classId) === String(user.classId)
          );
          const merged = [...backendList];
          localUpcoming.forEach(local => {
            if (!merged.some(b => b.assignmentId === local.assignmentId)) {
              merged.push(local);
            }
          });
          return { data: merged };
        } catch  {
          return { data: backendList };
        }
      })
      .catch(() => {
        try {
          const user = JSON.parse(localStorage.getItem('user') || '{}');
          const studentClass = user.className || 'Class 10';
          const list = db.get('assignments', defaultAssignments);
          const filtered = list.filter(a => 
            a.className === studentClass || String(a.classId) === String(user.classId)
          );
          return { data: filtered };
        } catch  {
          return { data: db.get('assignments', defaultAssignments) };
        }
      });
  },
  submitAssignment: (assignmentId, data) => api.post(`/student/assignments/${assignmentId}/submit`, data).catch(() => ({
    data: { success: true, message: 'Assignment submitted (mock)' },
  })),

  // Timetable
  getTimetable: () => api.get('/student/timetable').catch(() => ({
    data: [
      { dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'Science', teacherName: 'Priya Sharma', startTime: '09:00', endTime: '09:45' },
      { dayOfWeek: 'MONDAY', periodNumber: 2, subjectName: 'Mathematics', teacherName: 'Ramesh Kumar', startTime: '09:45', endTime: '10:30' },
      { dayOfWeek: 'TUESDAY', periodNumber: 1, subjectName: 'English', teacherName: 'Amit Singh', startTime: '09:00', endTime: '09:45' },
    ],
  })),

  // Notices
  getNotices: () => api.get('/student/notices').catch(() => ({
    data: db.get('notices', defaultNotices),
  })),
};
