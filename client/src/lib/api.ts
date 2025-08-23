import type {
  User,
  Course,
  Assignment,
  Attendance,
  Schedule,
  Submission,
  Forum,
  ForumPost,
  Notification,
  CourseMaterial,
  Institution,
  LoginCredentials,
  RegisterData,
  InsertCourse,
  InsertAssignment,
  InsertAttendance,
  InsertSchedule,
  InsertSubmission,
  InsertForum,
  InsertForumPost,
  InsertNotification,
  InsertCourseMaterial,
} from '../shared/schema2';


// ------------------- Helpers -------------------
function load<T>(key: string): T[] {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}
function save<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}
function genId() {
  return Date.now().toString() + Math.random().toString(36).substring(2, 6);
}

// ------------------- Auth -------------------
const USERS_KEY = "fake_users";

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<{ user: User }> => {
    const users = load<User>(USERS_KEY);
    const user = users.find(
      (u) => u.username === credentials.username && u.password === credentials.password
    );
    if (!user) throw new Error("Invalid credentials");
    return { user };
  },

  register: async (data: RegisterData): Promise<{ user: User }> => {
    const users = load<User>(USERS_KEY);
    if (users.some((u) => u.username === data.username)) {
      throw new Error("Username already exists");
    }
    const newUser: User = {
      id: genId(),
      username: data.username,
      email: data.email,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role || "student",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    users.push(newUser);
    save(USERS_KEY, users);
    return { user: newUser };
  },
};

export const usersAPI = {
  getUser: async (id: string): Promise<User> => {
    const users = load<User>(USERS_KEY);
    const user = users.find((u) => u.id === id);
    if (!user) throw new Error("User not found");
    return user;
  },
  getUsersByRole: async (role: string): Promise<User[]> => {
    const users = load<User>(USERS_KEY);
    return users.filter((u) => u.role === role);
  },
};

// ------------------- Courses -------------------
const COURSES_KEY = "fake_courses";

// export const coursesAPI = {
//   getAllCourses: async (): Promise<Course[]> => load<Course>(COURSES_KEY),
//   getCourse: async (id: string): Promise<Course> => {
//     const courses = load<Course>(COURSES_KEY);
//     const course = courses.find((c) => c.id === id);
//     if (!course) throw new Error("Course not found");
//     return course;
//   },
//   createCourse: async (course: InsertCourse): Promise<Course> => {
//     const courses = load<Course>(COURSES_KEY);
//     const newCourse: Course = { ...course, id: genId(), createdAt: new Date().toISOString() };
//     courses.push(newCourse);
//     save(COURSES_KEY, courses);
//     return newCourse;
//   },
//   getCoursesByTeacher: async (teacherId: string): Promise<Course[]> => {
//     const courses = load<Course>(COURSES_KEY);
//     return courses.filter((c) => c.teacherId === teacherId);
//   },
//   getCourseStudents: async (_courseId: string): Promise<User[]> => {
//     // no real enrollment logic yet, return all students
//     return usersAPI.getUsersByRole("student");
//   },
//   getStudentCourses: async (_studentId: string): Promise<Course[]> => {
//     return load<Course>(COURSES_KEY); // no enrollment logic yet
//   },
// };
import studentData from "../data/student.json";

function fakeDelay<T>(data: T, delay = 500): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), delay));
}

// ------------------- Courses (offline, in-memory) -------------------
export const coursesAPI = {
  getAllCourses: () => fakeDelay(studentData.courses),
  getCourse: (id: string) => {
    const course = studentData.courses.find(c => c.id === id);
    if (!course) throw new Error("Course not found");
    return fakeDelay(course);
  },
  getStudentCourses: (studentId: string) => {
    // For now, all courses from student.json
    return fakeDelay(studentData.courses);
  },
  getCoursesByTeacher: (teacherId: string) => {
    return fakeDelay(studentData.courses.filter(c => c.teacherId === teacherId));
  },
};

// ------------------- Attendance (offline) -------------------
export const attendanceAPI = {
  getStudentAttendance: (studentId: string) =>
    fakeDelay(studentData.attendance),
};

// ------------------- Submissions (offline) -------------------

export const submissionsAPI = {
  // Get submissions for a specific student
  getStudentSubmissions: async (studentId: string) => {
    const submissions = studentData.submissions || [];
    return fakeDelay(submissions.filter((s: any) => s.studentId === studentId));
  },

  // Get submissions for a specific course
  getSubmissionsByCourse: async (courseId: string) => {
    const submissions = studentData.submissions || [];
    return fakeDelay(submissions.filter((s: any) => s.courseId === courseId));
  },

  // (Optional) Get all submissions by teacher across all their courses
  getSubmissionsByTeacher: async (teacherId: string) => {
    const submissions = studentData.submissions || [];
    const courses = studentData.courses?.filter((c: any) => c.teacherId === teacherId) || [];
    const courseIds = courses.map((c: any) => c.id);

    return fakeDelay(submissions.filter((s: any) => courseIds.includes(s.courseId)));
  },
};

// ------------------- Schedules -------------------
const SCHEDULES_KEY = "fake_schedules";

export const schedulesAPI = {
  getSchedulesByCourse: async (courseId: string): Promise<Schedule[]> => {
    return load<Schedule>(SCHEDULES_KEY).filter((s) => s.courseId === courseId);
  },
  getSchedulesByDay: async (dayOfWeek: string): Promise<Schedule[]> => {
    return load<Schedule>(SCHEDULES_KEY).filter((s) => s.dayOfWeek === dayOfWeek);
  },
  createSchedule: async (schedule: InsertSchedule): Promise<Schedule> => {
    const schedules = load<Schedule>(SCHEDULES_KEY);
    const newSchedule: Schedule = { ...schedule, id: genId() };
    schedules.push(newSchedule);
    save(SCHEDULES_KEY, schedules);
    return newSchedule;
  },
};

// ------------------- Attendance -------------------
const ATTENDANCE_KEY = "fake_attendance";

// export const attendanceAPI = {
//   markAttendance: async (attendance: InsertAttendance): Promise<Attendance> => {
//     const list = load<Attendance>(ATTENDANCE_KEY);
//     const newA: Attendance = { ...attendance, id: genId(), markedAt: new Date().toISOString() };
//     list.push(newA);
//     save(ATTENDANCE_KEY, list);
//     return newA;
//   },
//   getAttendanceByStudent: async (studentId: string): Promise<Attendance[]> => {
//     return load<Attendance>(ATTENDANCE_KEY).filter((a) => a.studentId === studentId);
//   },
//   getAttendanceByCourse: async (courseId: string): Promise<Attendance[]> => {
//     return load<Attendance>(ATTENDANCE_KEY).filter((a) => a.courseId === courseId);
//   },
// };

// ------------------- Assignments -------------------
const ASSIGNMENTS_KEY = "fake_assignments";

export const assignmentsAPI = {
  getAssignmentsByCourse: async (courseId: string): Promise<Assignment[]> => {
    return load<Assignment>(ASSIGNMENTS_KEY).filter((a) => a.courseId === courseId);
  },
  getAssignment: async (id: string): Promise<Assignment> => {
    const list = load<Assignment>(ASSIGNMENTS_KEY);
    const a = list.find((x) => x.id === id);
    if (!a) throw new Error("Assignment not found");
    return a;
  },
  createAssignment: async (assignment: InsertAssignment): Promise<Assignment> => {
    const list = load<Assignment>(ASSIGNMENTS_KEY);
    const newA: Assignment = { ...assignment, id: genId(), createdAt: new Date().toISOString() };
    list.push(newA);
    save(ASSIGNMENTS_KEY, list);
    return newA;
  },
};

// ------------------- Submissions -------------------
const SUBMISSIONS_KEY = "fake_submissions";

// export const submissionsAPI = {
//   getSubmissionsByAssignment: async (assignmentId: string): Promise<Submission[]> =>
//     load<Submission>(SUBMISSIONS_KEY).filter((s) => s.assignmentId === assignmentId),
//   getSubmissionsByStudent: async (studentId: string): Promise<Submission[]> =>
//     load<Submission>(SUBMISSIONS_KEY).filter((s) => s.studentId === studentId),
//   createSubmission: async (submission: InsertSubmission): Promise<Submission> => {
//     const list = load<Submission>(SUBMISSIONS_KEY);
//     const newS: Submission = { ...submission, id: genId(), submittedAt: new Date().toISOString() };
//     list.push(newS);
//     save(SUBMISSIONS_KEY, list);
//     return newS;
//   },
//   gradeSubmission: async (
//     id: string,
//     score: number,
//     feedback: string,
//     gradedBy: string
//   ): Promise<Submission> => {
//     const list = load<Submission>(SUBMISSIONS_KEY);
//     const sub = list.find((s) => s.id === id);
//     if (!sub) throw new Error("Submission not found");
//     sub.score = score;
//     sub.feedback = feedback;
//     sub.status = "graded";
//     sub.gradedBy = gradedBy;
//     sub.gradedAt = new Date().toISOString();
//     save(SUBMISSIONS_KEY, list);
//     return sub;
//   },
// };

// ------------------- Forums -------------------
const FORUMS_KEY = "fake_forums";
const POSTS_KEY = "fake_posts";

export const forumsAPI = {
  getForumsByCourse: async (courseId: string): Promise<Forum[]> =>
    load<Forum>(FORUMS_KEY).filter((f) => f.courseId === courseId),
  createForum: async (forum: InsertForum): Promise<Forum> => {
    const list = load<Forum>(FORUMS_KEY);
    const newF: Forum = { ...forum, id: genId(), createdAt: new Date().toISOString() };
    list.push(newF);
    save(FORUMS_KEY, list);
    return newF;
  },
  getForumPosts: async (forumId: string): Promise<ForumPost[]> =>
    load<ForumPost>(POSTS_KEY).filter((p) => p.forumId === forumId),
  createForumPost: async (post: InsertForumPost): Promise<ForumPost> => {
    const list = load<ForumPost>(POSTS_KEY);
    const newP: ForumPost = { ...post, id: genId(), createdAt: new Date().toISOString() };
    list.push(newP);
    save(POSTS_KEY, list);
    return newP;
  },
};

// ------------------- Notifications -------------------
const NOTIFS_KEY = "fake_notifications";

export const notificationsAPI = {
  getUserNotifications: async (userId: string): Promise<Notification[]> =>
    load<Notification>(NOTIFS_KEY).filter((n) => n.userId === userId),
  createNotification: async (notification: InsertNotification): Promise<Notification> => {
    const list = load<Notification>(NOTIFS_KEY);
    const newN: Notification = { ...notification, id: genId(), createdAt: new Date().toISOString() };
    list.push(newN);
    save(NOTIFS_KEY, list);
    return newN;
  },
  markNotificationRead: async (id: string): Promise<void> => {
    const list = load<Notification>(NOTIFS_KEY);
    const notif = list.find((n) => n.id === id);
    if (notif) notif.isRead = true;
    save(NOTIFS_KEY, list);
  },
};

// ------------------- Course Materials -------------------
const MATERIALS_KEY = "fake_materials";

export const materialsAPI = {
  getMaterialsByCourse: async (courseId: string): Promise<CourseMaterial[]> =>
    load<CourseMaterial>(MATERIALS_KEY).filter((m) => m.courseId === courseId),
  createMaterial: async (material: InsertCourseMaterial): Promise<CourseMaterial> => {
    const list = load<CourseMaterial>(MATERIALS_KEY);
    const newM: CourseMaterial = { ...material, id: genId(), uploadedAt: new Date().toISOString() };
    list.push(newM);
    save(MATERIALS_KEY, list);
    return newM;
  },
  deleteMaterial: async (id: string): Promise<void> => {
    const list = load<CourseMaterial>(MATERIALS_KEY).filter((m) => m.id !== id);
    save(MATERIALS_KEY, list);
  },
};

// ------------------- Institutions -------------------
const INSTITUTIONS_KEY = "fake_institutions";

export const institutionsAPI = {
  getAllInstitutions: async (): Promise<Institution[]> => load<Institution>(INSTITUTIONS_KEY),
  createInstitution: async (institution: Institution): Promise<Institution> => {
    const list = load<Institution>(INSTITUTIONS_KEY);
    const newI: Institution = { ...institution, id: genId(), createdAt: new Date().toISOString() };
    list.push(newI);
    save(INSTITUTIONS_KEY, list);
    return newI;
  },
};

