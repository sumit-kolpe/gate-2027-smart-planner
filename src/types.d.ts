/** Permanent user-facing study records stored in schema version 1. */
export type SubjectId = 'ga' | 'math' | 'pds' | 'coa' | 'algo' | 'os' | 'cn' | 'db' | 'dl' | 'toc' | 'cd';
export type TopicId = `${SubjectId}.${string}`;
export type ISODate = `${number}-${number}-${number}`;
export type Phase = 'learn' | 'practice' | 'revise';
export interface Topic {
  id: TopicId;
  subject: SubjectId;
  group: string;
  label: string;
  priority: 0 | 1 | 2 | 3;
}
export interface TopicRecord extends Partial<Record<Phase, ISODate | 'prior'>> {
  partial?: Partial<Record<Phase, number>>;
}
export interface Preferences {
  name: string;
  personal: boolean;
  theme: 'dark' | 'light';
  exam: ISODate;
  time: string;
  start: ISODate;
  hours: number;
  rest: number[];
  target: number;
  mode: 'full' | 'weight';
  effort: Record<SubjectId, number>;
}
export type Session =
  | {subject: SubjectId; id: TopicId; phase: Phase; minutes: number; split: boolean}
  | {subject: null; id: string; phase: 'mock'; minutes: number};
export interface StudyDay {date: ISODate; rest: boolean; tasks: Session[];}
export interface Plan {
  asOf: ISODate;
  days: StudyDay[];
  deadline: Partial<Record<SubjectId, ISODate>>;
  capacity: number;
  remaining: number;
  pressure: boolean;
  unscheduled: number;
}
export interface PlannerState {
  version: 1;
  prefs: Preferences;
  progress: Partial<Record<TopicId, TopicRecord>>;
  baseline: null | {date: ISODate; deadline: Plan['deadline']; hours: number; rest: number[]; days: Pick<StudyDay, 'date' | 'tasks'>[]};
  history: {date: ISODate; id: string; phase: Phase | 'mock'; minutes: number}[];
  finished: Partial<Record<SubjectId, {date: ISODate | 'prior'; saved: number}>>;
  awards: Record<string, ISODate>;
  adaptive: Plan | null;
}

