'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, StudentRegistration } from '@/types';

interface AuthContextType {
  user: UserProfile | null;
  studentData: StudentRegistration | null;
  isLoading: boolean;
  loginAs: (role: UserRole, customName?: string, registeredStudent?: StudentRegistration) => void;
  logout: () => void;
  updateConsent: (agreed: boolean) => Promise<boolean>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USERS: Record<UserRole, { profile: UserProfile; student?: StudentRegistration }> = {
  student: {
    profile: {
      id: 'student-1',
      full_name: 'Tanmay Rahul Ahire',
      role: 'student',
      preferred_language: 'mr',
      phone: '+91 98220 54321',
      school_id: 'school-1',
      created_at: '2026-11-01T08:00:00.000Z',
      updated_at: '2026-11-01T08:00:00.000Z',
    },
    student: {
      id: 'student-1',
      registration_number: 'AIS-2026-1001',
      user_id: 'student-1',
      full_name: 'Tanmay Rahul Ahire',
      school_id: 'school-1',
      school_name: "Maratha Vidya Prasarak Samaj's High School, Satana",
      standard: '10',
      village_or_town: 'Satana',
      parent_name: 'Rahul K. Ahire',
      parent_contact: '+91 98220 54321',
      preferred_language: 'mr',
      guardian_consent_status: true,
      guardian_consent_date: '2026-11-01T08:00:00.000Z',
      rules_accepted_at: '2026-11-01T08:00:00.000Z',
      registration_status: 'active',
      created_at: '2026-11-01T08:00:00.000Z',
      updated_at: '2026-11-01T08:00:00.000Z',
    },
  },
  coordinator: {
    profile: {
      id: 'coord-1',
      full_name: 'Prof. Ramesh Patil',
      role: 'coordinator',
      preferred_language: 'mr',
      phone: '+91 98230 11223',
      school_id: 'school-1',
      created_at: '2026-10-15T09:00:00.000Z',
      updated_at: '2026-10-15T09:00:00.000Z',
    },
  },
  judge: {
    profile: {
      id: 'judge-1',
      full_name: 'Dr. Sunita Deshmukh',
      role: 'judge',
      preferred_language: 'en',
      phone: '+91 98225 66778',
      created_at: '2026-10-20T10:00:00.000Z',
      updated_at: '2026-10-20T10:00:00.000Z',
    },
  },
  admin: {
    profile: {
      id: 'admin-1',
      email: 'techrevolutee@gmail.com',
      full_name: 'AI Institute Satana Administrator',
      role: 'admin',
      preferred_language: 'en',
      created_at: '2026-10-01T08:00:00.000Z',
      updated_at: '2026-10-01T08:00:00.000Z',
    },
  },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [studentData, setStudentData] = useState<StudentRegistration | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const initSession = async () => {
      const savedRole = localStorage.getItem('ai_institute_active_role') as UserRole;
      const savedStudentRaw = localStorage.getItem('ai_institute_student_data');

      if (savedRole === 'admin') {
        try {
          const res = await fetch('/api/auth/admin', { cache: 'no-store' });
          if (res.ok && active) {
            const data = await res.json();
            if (data.authenticated) {
              setUser({
                ...DEMO_USERS.admin.profile,
                email: data.user?.email || DEMO_USERS.admin.profile.email,
                full_name: data.user?.full_name || DEMO_USERS.admin.profile.full_name,
              });
              setIsLoading(false);
              return;
            }
          }
        } catch {
          // ignore
        }
        // Admin cookie missing or expired — clear stale localStorage
        localStorage.removeItem('ai_institute_active_role');
      } else if (savedRole && DEMO_USERS[savedRole]) {
        if (active) {
          setUser(DEMO_USERS[savedRole].profile);
          if (savedStudentRaw && savedRole === 'student') {
            try {
              setStudentData(JSON.parse(savedStudentRaw));
            } catch {
              setStudentData(DEMO_USERS[savedRole].student || null);
            }
          } else {
            setStudentData(DEMO_USERS[savedRole].student || null);
          }
        }
      }
      if (active) setIsLoading(false);
    };

    initSession();
    return () => {
      active = false;
    };
  }, []);

  const loginAs = (role: UserRole, customName?: string, registeredStudent?: StudentRegistration) => {
    const defaultData = DEMO_USERS[role];
    const profile = customName
      ? { ...defaultData.profile, full_name: customName, id: registeredStudent?.user_id || defaultData.profile.id }
      : defaultData.profile;

    const finalStudent = registeredStudent || defaultData.student || null;
    setUser(profile);
    setStudentData(finalStudent);
    localStorage.setItem('ai_institute_active_role', role);
    if (registeredStudent) {
      localStorage.setItem('ai_institute_student_data', JSON.stringify(registeredStudent));
    } else {
      localStorage.removeItem('ai_institute_student_data');
    }
  };

  const logout = async () => {
    setUser(null);
    setStudentData(null);
    localStorage.removeItem('ai_institute_active_role');
    localStorage.removeItem('ai_institute_student_data');
    try {
      await fetch('/api/auth/admin', { method: 'DELETE' });
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      window.location.href = '/login';
    }
  };

  const updateConsent = async (agreed: boolean): Promise<boolean> => {
    if (!studentData) return false;
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Trans-Type': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'consent',
          student_id: studentData.id,
          consent: agreed,
        }),
      });
      if (res.ok) {
        setStudentData((prev) =>
          prev
            ? {
                ...prev,
                guardian_consent_status: agreed,
                guardian_consent_date: new Date().toISOString(),
              }
            : null
        );
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    return false;
  };

  const refreshProfile = async () => {
    if (user?.role === 'student' && studentData) {
      try {
        const res = await fetch(`/api/students?id=${studentData.id}`);
        if (res.ok) {
          const fresh = await res.json();
          setStudentData(fresh);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        studentData,
        isLoading,
        loginAs,
        logout,
        updateConsent,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
