export type Identity = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  photo?: string;
};

export type Experience = {
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  bullets: string[];
};

export type Education = {
  degree: string;
  institution: string;
  startDate: string;
  endDate: string;
  details: string;
};

export type Project = {
  name: string;
  description: string;
  link: string;
};

export type Certification = {
  name: string;
  issuer: string;
  year: string;
};

export type Cv = {
  identity: Identity;
  title: string;
  summary: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
  certifications: Certification[];
  languages: string[];
};

export type ApplicationStatus =
  | "draft"
  | "sent"
  | "interview"
  | "offer"
  | "rejected";

export type CvHistoryItem = {
  id: string;
  createdAt: number;
  cv: Cv;
  template: TemplateId;
  jobOffer?: string;
  jobTitle?: string;
  companyName?: string;
  status?: ApplicationStatus;
  appliedAt?: number;
  notes?: string;
  coverLetter?: string;
};

export type TemplateId = "atelier" | "modernist" | "executive";
export type Language = "fr" | "en";
export type Tone = "professional" | "impactful" | "concise" | "friendly";

export const emptyCv: Cv = {
  identity: { fullName: "", email: "", phone: "", location: "" },
  title: "",
  summary: "",
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: [],
  languages: [],
};

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "draft",
  "sent",
  "interview",
  "offer",
  "rejected",
];
