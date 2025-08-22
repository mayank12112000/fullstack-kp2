import { 
  type User, type InsertUser, 
  type Institution, type InsertInstitution,
  type Course, type InsertCourse,
  type CourseEnrollment, type InsertCourseEnrollment,
  type Schedule, type InsertSchedule,
  type Attendance, type InsertAttendance,
  type Assignment, type InsertAssignment,
  type Submission, type InsertSubmission,
  type Forum, type InsertForum,
  type ForumPost, type InsertForumPost,
  type Notification, type InsertNotification,
  type CourseMaterial, type InsertCourseMaterial
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;

  // Institutions
  createInstitution(institution: InsertInstitution): Promise<Institution>;
  getInstitution(id: string): Promise<Institution | undefined>;
  getAllInstitutions(): Promise<Institution[]>;

  // Courses
  createCourse(course: InsertCourse): Promise<Course>;
  getCourse(id: string): Promise<Course | undefined>;
  getCoursesByTeacher(teacherId: string): Promise<Course[]>;
  getCoursesByInstitution(institutionId: string): Promise<Course[]>;
  getAllCourses(): Promise<Course[]>;
  updateCourse(id: string, updates: Partial<Course>): Promise<Course | undefined>;

  // Course Enrollments
  enrollStudent(enrollment: InsertCourseEnrollment): Promise<CourseEnrollment>;
  getStudentCourses(studentId: string): Promise<Course[]>;
  getCourseStudents(courseId: string): Promise<User[]>;
  unenrollStudent(studentId: string, courseId: string): Promise<void>;

  // Schedules
  createSchedule(schedule: InsertSchedule): Promise<Schedule>;
  getSchedulesByCourse(courseId: string): Promise<Schedule[]>;
  getSchedulesByDay(dayOfWeek: string): Promise<Schedule[]>;
  updateSchedule(id: string, updates: Partial<Schedule>): Promise<Schedule | undefined>;

  // Attendance
  markAttendance(attendance: InsertAttendance): Promise<Attendance>;
  getAttendanceByStudent(studentId: string, courseId?: string): Promise<Attendance[]>;
  getAttendanceByCourse(courseId: string, date?: Date): Promise<Attendance[]>;

  // Assignments
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  getAssignment(id: string): Promise<Assignment | undefined>;
  getAssignmentsByCourse(courseId: string): Promise<Assignment[]>;
  updateAssignment(id: string, updates: Partial<Assignment>): Promise<Assignment | undefined>;

  // Submissions
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  getSubmissionsByAssignment(assignmentId: string): Promise<Submission[]>;
  getSubmissionsByStudent(studentId: string): Promise<Submission[]>;
  gradeSubmission(id: string, score: number, feedback: string, gradedBy: string): Promise<Submission | undefined>;

  // Forums
  createForum(forum: InsertForum): Promise<Forum>;
  getForumsByCourse(courseId: string): Promise<Forum[]>;
  getForum(id: string): Promise<Forum | undefined>;

  // Forum Posts
  createForumPost(post: InsertForumPost): Promise<ForumPost>;
  getPostsByForum(forumId: string): Promise<ForumPost[]>;
  getPostReplies(parentId: string): Promise<ForumPost[]>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationRead(id: string): Promise<void>;

  // Course Materials
  createCourseMaterial(material: InsertCourseMaterial): Promise<CourseMaterial>;
  getMaterialsByCourse(courseId: string): Promise<CourseMaterial[]>;
  deleteMaterial(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private institutions: Map<string, Institution> = new Map();
  private courses: Map<string, Course> = new Map();
  private enrollments: Map<string, CourseEnrollment> = new Map();
  private schedules: Map<string, Schedule> = new Map();
  private attendance: Map<string, Attendance> = new Map();
  private assignments: Map<string, Assignment> = new Map();
  private submissions: Map<string, Submission> = new Map();
  private forums: Map<string, Forum> = new Map();
  private forumPosts: Map<string, ForumPost> = new Map();
  private notifications: Map<string, Notification> = new Map();
  private courseMaterials: Map<string, CourseMaterial> = new Map();

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData() {
    // Create default institution
    const institution: Institution = {
      id: "inst-1",
      name: "EduPlatform University",
      code: "EPU",
      address: "123 Education St, Learning City",
      phone: "+1-555-0123",
      email: "admin@eduplatform.edu",
      website: "https://www.eduplatform.edu",
      logo: null,
      createdAt: new Date(),
    };
    this.institutions.set(institution.id, institution);

    // Create default users
    const adminUser: User = {
      id: "user-admin",
      username: "admin",
      email: "admin@eduplatform.edu",
      password: "hashed_password", // In real app, this would be hashed
      firstName: "System",
      lastName: "Administrator",
      role: "admin",
      avatar: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const teacher: User = {
      id: "user-teacher",
      username: "sarah.johnson",
      email: "sarah.johnson@eduplatform.edu",
      password: "hashed_password",
      firstName: "Sarah",
      lastName: "Johnson",
      role: "teacher",
      avatar: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const student: User = {
      id: "user-student",
      username: "john.doe",
      email: "john.doe@eduplatform.edu",
      password: "hashed_password",
      firstName: "John",
      lastName: "Doe",
      role: "student",
      avatar: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.set(adminUser.id, adminUser);
    this.users.set(teacher.id, teacher);
    this.users.set(student.id, student);

    // Create sample courses
    const course1: Course = {
      id: "course-1",
      name: "Advanced Mathematics",
      code: "MATH401",
      description: "Advanced mathematical concepts for senior students",
      gradeLevel: "Grade 12",
      semester: "Fall 2024",
      credits: 3,
      teacherId: teacher.id,
      institutionId: institution.id,
      thumbnail: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.courses.set(course1.id, course1);

    // Create sample schedule
    const schedule: Schedule = {
      id: "sched-1",
      courseId: course1.id,
      dayOfWeek: "monday",
      startTime: "09:00",
      endTime: "10:30",
      room: "Room 204",
      type: "lecture",
      isRecurring: true,
    };

    this.schedules.set(schedule.id, schedule);

    // Enroll student in course
    const enrollment: CourseEnrollment = {
      id: "enroll-1",
      studentId: student.id,
      courseId: course1.id,
      enrolledAt: new Date(),
      status: "active",
    };

    this.enrollments.set(enrollment.id, enrollment);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      role: insertUser.role || "student",
      avatar: insertUser.avatar || null,
      isActive: insertUser.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  // Institution methods
  async createInstitution(insertInstitution: InsertInstitution): Promise<Institution> {
    const id = randomUUID();
    const institution: Institution = {
      ...insertInstitution,
      id,
      email: insertInstitution.email || null,
      address: insertInstitution.address || null,
      phone: insertInstitution.phone || null,
      website: insertInstitution.website || null,
      logo: insertInstitution.logo || null,
      createdAt: new Date(),
    };
    this.institutions.set(id, institution);
    return institution;
  }

  async getInstitution(id: string): Promise<Institution | undefined> {
    return this.institutions.get(id);
  }

  async getAllInstitutions(): Promise<Institution[]> {
    return Array.from(this.institutions.values());
  }

  // Course methods
  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const id = randomUUID();
    const course: Course = {
      ...insertCourse,
      id,
      description: insertCourse.description || null,
      credits: insertCourse.credits || null,
      teacherId: insertCourse.teacherId || null,
      institutionId: insertCourse.institutionId || null,
      thumbnail: insertCourse.thumbnail || null,
      isActive: insertCourse.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.courses.set(id, course);
    return course;
  }

  async getCourse(id: string): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async getCoursesByTeacher(teacherId: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.teacherId === teacherId);
  }

  async getCoursesByInstitution(institutionId: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.institutionId === institutionId);
  }

  async getAllCourses(): Promise<Course[]> {
    return Array.from(this.courses.values());
  }

  async updateCourse(id: string, updates: Partial<Course>): Promise<Course | undefined> {
    const course = this.courses.get(id);
    if (!course) return undefined;
    
    const updatedCourse = { ...course, ...updates, updatedAt: new Date() };
    this.courses.set(id, updatedCourse);
    return updatedCourse;
  }

  // Enrollment methods
  async enrollStudent(insertEnrollment: InsertCourseEnrollment): Promise<CourseEnrollment> {
    const id = randomUUID();
    const enrollment: CourseEnrollment = {
      ...insertEnrollment,
      id,
      enrolledAt: new Date(),
    };
    this.enrollments.set(id, enrollment);
    return enrollment;
  }

  async getStudentCourses(studentId: string): Promise<Course[]> {
    const studentEnrollments = Array.from(this.enrollments.values())
      .filter(enrollment => enrollment.studentId === studentId && enrollment.status === 'active');
    
    return studentEnrollments
      .map(enrollment => this.courses.get(enrollment.courseId!))
      .filter(course => course !== undefined) as Course[];
  }

  async getCourseStudents(courseId: string): Promise<User[]> {
    const courseEnrollments = Array.from(this.enrollments.values())
      .filter(enrollment => enrollment.courseId === courseId && enrollment.status === 'active');
    
    return courseEnrollments
      .map(enrollment => this.users.get(enrollment.studentId!))
      .filter(user => user !== undefined) as User[];
  }

  async unenrollStudent(studentId: string, courseId: string): Promise<void> {
    for (const [id, enrollment] of this.enrollments) {
      if (enrollment.studentId === studentId && enrollment.courseId === courseId) {
        this.enrollments.delete(id);
        break;
      }
    }
  }

  // Schedule methods
  async createSchedule(insertSchedule: InsertSchedule): Promise<Schedule> {
    const id = randomUUID();
    const schedule: Schedule = {
      ...insertSchedule,
      id,
    };
    this.schedules.set(id, schedule);
    return schedule;
  }

  async getSchedulesByCourse(courseId: string): Promise<Schedule[]> {
    return Array.from(this.schedules.values()).filter(schedule => schedule.courseId === courseId);
  }

  async getSchedulesByDay(dayOfWeek: string): Promise<Schedule[]> {
    return Array.from(this.schedules.values()).filter(schedule => schedule.dayOfWeek === dayOfWeek);
  }

  async updateSchedule(id: string, updates: Partial<Schedule>): Promise<Schedule | undefined> {
    const schedule = this.schedules.get(id);
    if (!schedule) return undefined;
    
    const updatedSchedule = { ...schedule, ...updates };
    this.schedules.set(id, updatedSchedule);
    return updatedSchedule;
  }

  // Attendance methods
  async markAttendance(insertAttendance: InsertAttendance): Promise<Attendance> {
    const id = randomUUID();
    const attendance: Attendance = {
      ...insertAttendance,
      id,
      markedAt: new Date(),
    };
    this.attendance.set(id, attendance);
    return attendance;
  }

  async getAttendanceByStudent(studentId: string, courseId?: string): Promise<Attendance[]> {
    return Array.from(this.attendance.values()).filter(record => 
      record.studentId === studentId && (!courseId || record.courseId === courseId)
    );
  }

  async getAttendanceByCourse(courseId: string, date?: Date): Promise<Attendance[]> {
    return Array.from(this.attendance.values()).filter(record => {
      const matchesCourse = record.courseId === courseId;
      if (!date) return matchesCourse;
      
      const recordDate = new Date(record.date);
      return matchesCourse && 
        recordDate.toDateString() === date.toDateString();
    });
  }

  // Assignment methods
  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const id = randomUUID();
    const assignment: Assignment = {
      ...insertAssignment,
      id,
      createdAt: new Date(),
    };
    this.assignments.set(id, assignment);
    return assignment;
  }

  async getAssignment(id: string): Promise<Assignment | undefined> {
    return this.assignments.get(id);
  }

  async getAssignmentsByCourse(courseId: string): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => assignment.courseId === courseId);
  }

  async updateAssignment(id: string, updates: Partial<Assignment>): Promise<Assignment | undefined> {
    const assignment = this.assignments.get(id);
    if (!assignment) return undefined;
    
    const updatedAssignment = { ...assignment, ...updates };
    this.assignments.set(id, updatedAssignment);
    return updatedAssignment;
  }

  // Submission methods
  async createSubmission(insertSubmission: InsertSubmission): Promise<Submission> {
    const id = randomUUID();
    const submission: Submission = {
      ...insertSubmission,
      id,
      submittedAt: new Date(),
      gradedAt: null,
      gradedBy: null,
    };
    this.submissions.set(id, submission);
    return submission;
  }

  async getSubmissionsByAssignment(assignmentId: string): Promise<Submission[]> {
    return Array.from(this.submissions.values()).filter(submission => submission.assignmentId === assignmentId);
  }

  async getSubmissionsByStudent(studentId: string): Promise<Submission[]> {
    return Array.from(this.submissions.values()).filter(submission => submission.studentId === studentId);
  }

  async gradeSubmission(id: string, score: number, feedback: string, gradedBy: string): Promise<Submission | undefined> {
    const submission = this.submissions.get(id);
    if (!submission) return undefined;
    
    const gradedSubmission = {
      ...submission,
      score,
      feedback,
      gradedBy,
      gradedAt: new Date(),
      status: 'graded' as const,
    };
    this.submissions.set(id, gradedSubmission);
    return gradedSubmission;
  }

  // Forum methods
  async createForum(insertForum: InsertForum): Promise<Forum> {
    const id = randomUUID();
    const forum: Forum = {
      ...insertForum,
      id,
      createdAt: new Date(),
    };
    this.forums.set(id, forum);
    return forum;
  }

  async getForumsByCourse(courseId: string): Promise<Forum[]> {
    return Array.from(this.forums.values()).filter(forum => forum.courseId === courseId);
  }

  async getForum(id: string): Promise<Forum | undefined> {
    return this.forums.get(id);
  }

  // Forum Post methods
  async createForumPost(insertPost: InsertForumPost): Promise<ForumPost> {
    const id = randomUUID();
    const post: ForumPost = {
      ...insertPost,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.forumPosts.set(id, post);
    return post;
  }

  async getPostsByForum(forumId: string): Promise<ForumPost[]> {
    return Array.from(this.forumPosts.values()).filter(post => post.forumId === forumId && !post.parentId);
  }

  async getPostReplies(parentId: string): Promise<ForumPost[]> {
    return Array.from(this.forumPosts.values()).filter(post => post.parentId === parentId);
  }

  // Notification methods
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values()).filter(notification => notification.userId === userId);
  }

  async markNotificationRead(id: string): Promise<void> {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.isRead = true;
      this.notifications.set(id, notification);
    }
  }

  // Course Material methods
  async createCourseMaterial(insertMaterial: InsertCourseMaterial): Promise<CourseMaterial> {
    const id = randomUUID();
    const material: CourseMaterial = {
      ...insertMaterial,
      id,
      uploadedAt: new Date(),
    };
    this.courseMaterials.set(id, material);
    return material;
  }

  async getMaterialsByCourse(courseId: string): Promise<CourseMaterial[]> {
    return Array.from(this.courseMaterials.values()).filter(material => material.courseId === courseId);
  }

  async deleteMaterial(id: string): Promise<void> {
    this.courseMaterials.delete(id);
  }
}

export const storage = new MemStorage();
