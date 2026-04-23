import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type AppLanguage = "fr" | "en";

const STORAGE_KEY = "cv-builder.app-language.v1";

const dict = {
  fr: {
    appName: "CV Builder",
    common: {
      back: "Retour",
      cancel: "Annuler",
      save: "Enregistrer",
      delete: "Supprimer",
      edit: "Modifier",
      add: "Ajouter",
      continue: "Continuer",
      reset: "Réinitialiser",
      loading: "Chargement…",
      retry: "Réessayer",
      close: "Fermer",
      copy: "Copier",
      copied: "Copié",
      yes: "Oui",
      no: "Non",
      from: "De",
      to: "À",
      present: "Aujourd'hui",
      optional: "facultatif",
      done: "Terminé",
      generating: "Génération…",
      analysing: "Analyse…",
      exporting: "Export…",
      somethingWrong: "Une erreur est survenue. Réessayez.",
    },
    home: {
      eyebrow: "CV Builder",
      title: "Créez un CV qui\ndécroche le job.",
      subtitle:
        "Construisez votre profil une fois, puis adaptez-le à chaque offre grâce à la réécriture intelligente.",
      experiences: "Expériences",
      skills: "Compétences",
      generated: "CV générés",
      readyEyebrow: "Prêt à générer",
      step1Eyebrow: "Étape 1",
      readyTitle: "Adaptez votre CV à une offre",
      step1Title: "Complétez votre profil",
      readyDesc:
        "Collez une description de poste, choisissez un modèle, et nous réécrirons votre CV autour — sans rien inventer.",
      step1Desc:
        "Ajoutez votre identité, vos expériences et vos compétences. Nous n'inventerons jamais ce que vous n'avez pas écrit.",
      generateNow: "Générer maintenant",
      buildProfile: "Construire mon profil",
      profile: "Profil",
      profileSub: "Modifier vos données",
      history: "Historique",
      historySub: (n: number) => `${n} version${n > 1 ? "s" : ""}`,
      tracker: "Candidatures",
      trackerSub: "Suivre vos envois",
      importCv: "Importer un CV",
      importCvSub: "Coller un CV existant",
      templates: "Modèles",
      noCvs: "Aucun CV pour l'instant",
      noCvsDesc:
        "Vos CV générés apparaîtront ici pour les retrouver, modifier ou exporter à tout moment.",
      recent: "Récents",
      newCv: "Démarrer un nouveau CV",
      completeProfileFirst:
        "Complétez votre profil pour activer la génération.",
    },
    profile: {
      header: "Votre profil",
      identityEyebrow: "Identité",
      photo: "Photo",
      addPhoto: "Ajouter une photo",
      changePhoto: "Changer la photo",
      removePhoto: "Retirer la photo",
      fullName: "Nom complet",
      title: "Titre professionnel",
      email: "Email",
      phone: "Téléphone",
      location: "Localisation",
      summary: "Résumé",
      summaryLabel: "Résumé professionnel",
      summaryPlaceholder:
        "Un court paragraphe sur votre parcours et ce qui vous motive.",
      skills: "Compétences",
      skillPlaceholder: "Ajouter une compétence",
      languages: "Langues parlées",
      languagePlaceholder: "ex. Français (langue maternelle)",
      experience: "Expériences",
      experienceN: (i: number) => `Expérience ${i}`,
      role: "Poste",
      company: "Entreprise",
      highlights: "Points clés (un par ligne)",
      highlightsPlaceholder:
        "- J'ai dirigé une équipe de 5 ingénieurs\n- J'ai livré X augmentant Y de 30%",
      education: "Formation",
      educationN: (i: number) => `Formation ${i}`,
      degree: "Diplôme",
      institution: "Établissement",
      details: "Détails",
      projects: "Projets",
      projectN: (i: number) => `Projet ${i}`,
      name: "Nom",
      description: "Description",
      link: "Lien",
      certifications: "Certifications",
      certificationN: (i: number) => `Certification ${i}`,
      certName: "Intitulé",
      issuer: "Organisme",
      year: "Année",
      continueGen: "Aller à la génération",
      resetTitle: "Réinitialiser le profil ?",
      resetDesc: "Toutes vos données sur cet appareil seront effacées.",
      photoPermDenied:
        "Permission refusée. Autorisez l'accès aux photos dans vos réglages.",
    },
    generate: {
      eyebrow: "Étape 2",
      title: "Adaptez votre CV au poste",
      subtitle:
        "Collez l'offre (facultatif) et l'IA adapte la formulation, l'ordre et les accents — sans rien inventer.",
      jobOfferLabel: "Offre d'emploi (facultatif)",
      jobOfferPlaceholder: "Collez la description du poste ici…",
      analyseMatch: "Analyser la compatibilité",
      matchScore: "Score de compatibilité",
      strengths: "Points forts",
      gaps: "Manques",
      keywords: "Mots-clés à inclure",
      languageHeader: "Langue du CV",
      toneHeader: "Ton",
      templateHeader: "Modèle",
      selected: "Sélectionné",
      use: "Utiliser",
      generate: "Générer le CV",
      tones: {
        professional: "Professionnel",
        impactful: "Percutant",
        concise: "Concis",
        friendly: "Chaleureux",
      },
    },
    preview: {
      eyebrow: "Aperçu",
      editProfile: "Modifier le profil",
      exportPdf: "Exporter en PDF",
      deleteCv: "Supprimer ce CV",
      deleteConfirmTitle: "Supprimer ce CV ?",
      deleteConfirmDesc: "Action irréversible.",
      notFound: "CV introuvable",
      notFoundDesc: "Il a peut-être été supprimé.",
      goBack: "Retour",
      summary: "Résumé",
      skills: "Compétences",
      coverLetter: "Lettre de motivation",
      generateCoverLetter: "Générer une lettre",
      regenerateCoverLetter: "Régénérer la lettre",
      tracking: "Suivi de candidature",
      companyName: "Entreprise",
      status: "Statut",
      notes: "Notes",
      notesPlaceholder: "Contact, salaire visé, deadline…",
      saved: "Enregistré",
      exportFailed: "Export échoué",
    },
    history: {
      eyebrow: "Bibliothèque",
      title: "Vos CV générés",
      empty: "Aucun élément",
      emptyDesc:
        "Chaque CV généré est sauvegardé ici pour le rouvrir, changer de modèle ou réexporter.",
      generateOne: "En générer un",
      clearAll: "Tout effacer",
      clearTitle: "Tout effacer ?",
      clearDesc: "Tous les CV sauvegardés seront supprimés de cet appareil.",
    },
    tracker: {
      eyebrow: "Tracker",
      title: "Suivi des candidatures",
      empty: "Aucune candidature",
      emptyDesc:
        "Générez un CV pour une offre, puis suivez ici l'état de la candidature.",
      filterAll: "Toutes",
      stats: {
        sent: "Envoyées",
        interview: "Entretiens",
        offer: "Offres",
      },
      statuses: {
        draft: "Brouillon",
        sent: "Envoyée",
        interview: "Entretien",
        offer: "Offre",
        rejected: "Refusée",
      },
    },
    importCv: {
      title: "Importer un CV existant",
      eyebrow: "Import",
      subtitle:
        "Collez le contenu de votre CV (PDF copié, Word, etc.). L'IA extrait les sections sans rien inventer.",
      pasteLabel: "Texte du CV",
      pastePlaceholder:
        "Collez ici le texte intégral de votre CV existant…",
      parse: "Importer dans mon profil",
      replaceTitle: "Remplacer votre profil ?",
      replaceDesc:
        "Cela écrasera vos données actuelles. Continuer ?",
      success: "Profil importé",
      successDesc: "Vous pouvez maintenant le compléter et générer.",
    },
    coverLetter: {
      title: "Lettre de motivation",
      eyebrow: "Lettre",
      jobOfferRequired:
        "Ajoutez d'abord une offre dans la génération pour créer une lettre.",
      empty: "Aucune lettre pour ce CV.",
      generate: "Générer la lettre",
      regenerate: "Régénérer",
      copy: "Copier",
      share: "Partager",
      exportPdf: "Exporter en PDF",
    },
    languageToggle: {
      label: "Langue de l'interface",
    },
  },
  en: {
    appName: "CV Builder",
    common: {
      back: "Back",
      cancel: "Cancel",
      save: "Save",
      delete: "Delete",
      edit: "Edit",
      add: "Add",
      continue: "Continue",
      reset: "Reset",
      loading: "Loading…",
      retry: "Retry",
      close: "Close",
      copy: "Copy",
      copied: "Copied",
      yes: "Yes",
      no: "No",
      from: "From",
      to: "To",
      present: "Present",
      optional: "optional",
      done: "Done",
      generating: "Generating…",
      analysing: "Analysing…",
      exporting: "Exporting…",
      somethingWrong: "Something went wrong. Please try again.",
    },
    home: {
      eyebrow: "CV Builder",
      title: "Craft a CV that\nlands the role.",
      subtitle:
        "Build your profile once, then tailor it to every job offer with intelligent rewriting.",
      experiences: "Experiences",
      skills: "Skills",
      generated: "Generated",
      readyEyebrow: "Ready to generate",
      step1Eyebrow: "Step 1",
      readyTitle: "Tailor your CV to a job offer",
      step1Title: "Complete your profile",
      readyDesc:
        "Paste a job description, choose a template, and we'll rewrite your CV around it — facts intact.",
      step1Desc:
        "Add your identity, experiences, and skills. We'll never invent anything you didn't write.",
      generateNow: "Generate now",
      buildProfile: "Build my profile",
      profile: "Profile",
      profileSub: "Edit your data",
      history: "History",
      historySub: (n: number) => `${n} version${n === 1 ? "" : "s"}`,
      tracker: "Applications",
      trackerSub: "Track your applications",
      importCv: "Import a CV",
      importCvSub: "Paste an existing CV",
      templates: "Templates",
      noCvs: "No CVs yet",
      noCvsDesc:
        "Generated CVs will appear here so you can re-use, tweak, or export them anytime.",
      recent: "Recent",
      newCv: "Start a new CV",
      completeProfileFirst: "Complete your profile to enable generation.",
    },
    profile: {
      header: "Your profile",
      identityEyebrow: "Identity",
      photo: "Photo",
      addPhoto: "Add a photo",
      changePhoto: "Change photo",
      removePhoto: "Remove photo",
      fullName: "Full name",
      title: "Professional title",
      email: "Email",
      phone: "Phone",
      location: "Location",
      summary: "Summary",
      summaryLabel: "Professional summary",
      summaryPlaceholder:
        "A short paragraph about your experience and what drives you.",
      skills: "Skills",
      skillPlaceholder: "Add a skill",
      languages: "Languages",
      languagePlaceholder: "e.g. French (native)",
      experience: "Experience",
      experienceN: (i: number) => `Experience ${i}`,
      role: "Role",
      company: "Company",
      highlights: "Highlights (one per line)",
      highlightsPlaceholder:
        "- Led a team of 5 engineers\n- Shipped X improving Y by 30%",
      education: "Education",
      educationN: (i: number) => `Education ${i}`,
      degree: "Degree",
      institution: "Institution",
      details: "Details",
      projects: "Projects",
      projectN: (i: number) => `Project ${i}`,
      name: "Name",
      description: "Description",
      link: "Link",
      certifications: "Certifications",
      certificationN: (i: number) => `Certification ${i}`,
      certName: "Name",
      issuer: "Issuer",
      year: "Year",
      continueGen: "Continue to generation",
      resetTitle: "Reset profile?",
      resetDesc: "This clears all your data on this device.",
      photoPermDenied:
        "Permission denied. Please allow photo access in your settings.",
    },
    generate: {
      eyebrow: "Step 2",
      title: "Adapt your CV to the role",
      subtitle:
        "Paste the job description (optional) and let the AI tailor wording, ordering, and emphasis — never inventing facts.",
      jobOfferLabel: "Job offer (optional)",
      jobOfferPlaceholder: "Paste the job description here…",
      analyseMatch: "Analyse match",
      matchScore: "Match score",
      strengths: "Strengths",
      gaps: "Gaps",
      keywords: "Keywords to include",
      languageHeader: "CV language",
      toneHeader: "Tone",
      templateHeader: "Template",
      selected: "Selected",
      use: "Use",
      generate: "Generate CV",
      tones: {
        professional: "Professional",
        impactful: "Impactful",
        concise: "Concise",
        friendly: "Friendly",
      },
    },
    preview: {
      eyebrow: "Preview",
      editProfile: "Edit profile",
      exportPdf: "Export PDF",
      deleteCv: "Delete this CV",
      deleteConfirmTitle: "Delete this CV?",
      deleteConfirmDesc: "This cannot be undone.",
      notFound: "CV not found",
      notFoundDesc: "It may have been deleted.",
      goBack: "Go back",
      summary: "Summary",
      skills: "Skills",
      coverLetter: "Cover letter",
      generateCoverLetter: "Generate a letter",
      regenerateCoverLetter: "Regenerate letter",
      tracking: "Application tracking",
      companyName: "Company",
      status: "Status",
      notes: "Notes",
      notesPlaceholder: "Contact, target salary, deadline…",
      saved: "Saved",
      exportFailed: "Export failed",
    },
    history: {
      eyebrow: "Library",
      title: "Your generated CVs",
      empty: "Nothing here yet",
      emptyDesc:
        "Each CV you generate is saved here so you can re-open it, change templates, or export again.",
      generateOne: "Generate one",
      clearAll: "Clear all",
      clearTitle: "Clear history?",
      clearDesc: "All saved CVs will be removed from this device.",
    },
    tracker: {
      eyebrow: "Tracker",
      title: "Applications",
      empty: "No applications yet",
      emptyDesc:
        "Generate a CV for a job offer, then track its status here.",
      filterAll: "All",
      stats: { sent: "Sent", interview: "Interviews", offer: "Offers" },
      statuses: {
        draft: "Draft",
        sent: "Sent",
        interview: "Interview",
        offer: "Offer",
        rejected: "Rejected",
      },
    },
    importCv: {
      title: "Import an existing CV",
      eyebrow: "Import",
      subtitle:
        "Paste your CV content (copied from PDF, Word, etc.). The AI extracts sections without inventing anything.",
      pasteLabel: "CV text",
      pastePlaceholder: "Paste your existing CV text here…",
      parse: "Import into my profile",
      replaceTitle: "Replace your profile?",
      replaceDesc: "This will overwrite your current data. Continue?",
      success: "Profile imported",
      successDesc: "You can now refine it and generate.",
    },
    coverLetter: {
      title: "Cover letter",
      eyebrow: "Letter",
      jobOfferRequired:
        "Add a job offer when generating to enable cover letters.",
      empty: "No letter for this CV yet.",
      generate: "Generate the letter",
      regenerate: "Regenerate",
      copy: "Copy",
      share: "Share",
      exportPdf: "Export PDF",
    },
    languageToggle: {
      label: "Interface language",
    },
  },
} as const;

export type Dict = (typeof dict)["fr"];

type I18nCtx = {
  lang: AppLanguage;
  t: Dict;
  setLang: (l: AppLanguage) => void;
  toggleLang: () => void;
  ready: boolean;
};

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>("fr");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const v = await AsyncStorage.getItem(STORAGE_KEY);
        if (v === "fr" || v === "en") setLangState(v);
      } catch {}
      setReady(true);
    })();
  }, []);

  const setLang = useCallback((l: AppLanguage) => {
    setLangState(l);
    void AsyncStorage.setItem(STORAGE_KEY, l);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: AppLanguage = prev === "fr" ? "en" : "fr";
      void AsyncStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ lang, t: dict[lang] as Dict, setLang, toggleLang, ready }),
    [lang, setLang, toggleLang, ready],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
