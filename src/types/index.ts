export type UserRole = 'secretary' | 'doctor';

export interface UserProfile {
  uid: string;
  name: string;
  role: UserRole;
  email?: string;
  createdAt?: any;
}

export type PatientStatus = 'with_secretary' | 'sent_to_doctor' | 'seen';

/**
 * Visit/service types selected for a patient. Multiple types can be
 * selected together (for example: كشف + إيكو + استشارة).
 */
export type VisitTypeId =
  | 'exam'
  | 'followup'
  | 'first_visit'
  | 'echo'
  | 'consultation';

export interface Patient {
  id: string;
  code: number;
  name: string;
  name_lower: string;
  /** Readable age text kept for backward compatibility (e.g. "34 سنة"). */
  age: string;
  /** Optional split age parts. */
  ageDay?: string;
  ageMonth?: string;
  ageYear?: string;
  /** Selected visit types (كشف / إعادة / أول مرة / إيكو / استشارة). */
  visitTypes?: VisitTypeId[];
  address: string;
  phone: string;
  // Clinical fields
  co: string; // C/O - Complaint of
  oe: string; // O/E - On Examination
  investigation: string; // Investigation
  diagnosis: string; // Diagnosis
  rx: string; // R/ - Prescription & Treatment
  status: PatientStatus;
  sentToDoctorAt?: any;
  createdBy: string;
  createdByName?: string;
  createdAt: any;
  updatedBy?: string;
  updatedByName?: string;
  updatedAt?: any;
}

export interface FollowupVisit {
  id: string;
  patientId: string;
  date: string;
  notes: string;
  status: 'sent_to_doctor' | 'seen';
  visitTypes?: VisitTypeId[];
  createdBy: string;
  createdByName?: string;
  createdAt: any;
}
