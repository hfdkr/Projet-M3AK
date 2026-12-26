/** The whole catalogue, in the order people see it. Loaded by seed.js. */
import { DOC, external, l } from "./build.js";
import { FACTS } from "./facts.js";
import { FIRST_CATALOGUE } from "./first.js";
import { OFFICIAL } from "./official.js";
import { RESTORED } from "./restored.js";

const topic = (slug, icon, name, description) => ({ slug, icon, name, description, services: [] });

const NEW_TOPICS = [
  topic("social-support", "support", l("Social support", "Aide sociale", "الدعم الاجتماعي"), l("Direct aid and the registers that open the door to it.", "Les aides directes et les registres qui y donnent accès.", "الدعم المباشر والسجلات التي تفتح الباب إليه.")),
  topic("bills-payments", "bills", l("Bills and fees", "Factures et frais", "الفواتير والرسوم"), l("Utilities, administrative fees, fines, insurance and subscriptions.", "Factures, frais administratifs, amendes, assurances et abonnements.", "الفواتير والرسوم الإدارية والمخالفات والتأمين والاشتراكات.")),
  topic("business", "business", l("Business creation", "Création d'entreprise", "إنشاء المقاولات"), l("Create, protect and finance your activity.", "Créez, protégez et financez votre activité.", "أنشئ نشاطك واحمه وموّله.")),
  topic("legal-rights", "justice", l("Law and rights", "Justice et droits", "القانون والحقوق"), l("Criminal record, court cases, legal texts and personal data.", "Casier judiciaire, affaires en justice, textes de loi et données personnelles.", "السجل العدلي والقضايا والنصوص القانونية والمعطيات الشخصية.")),
  topic("family-community", "family", l("Family and community", "Famille et vie sociale", "الأسرة والمجتمع"), l("Support for widows, for disability and for families abroad.", "Aide aux veuves, handicap et familles à l'étranger.", "دعم الأرامل والأشخاص في وضعية إعاقة والأسر بالخارج.")),
  topic("public-administration", "administration", l("Public administration", "Administration publique", "الإدارة العمومية"), l("Local authorities, permits, complaints and access to information.", "Autorités locales, autorisations, réclamations et accès à l'information.", "السلطات المحلية والتراخيص والشكايات والحصول على المعلومات.")),
  topic("youth", "youth", l("Youth and scholarships", "Jeunesse et bourses", "الشباب والمنح"), l("Free museums, reduced travel and scholarships.", "Musées gratuits, transports réduits et bourses.", "متاحف مجانية ونقل مخفض ومنح دراسية.")),
  topic("professional-development", "skills", l("Skills and careers", "Compétences et carrière", "الكفاءات والمسار المهني"), l("Training that leads to a job, at every level.", "Des formations qui mènent à l'emploi, à tous les niveaux.", "تكوينات تؤدي إلى الشغل في كل المستويات.")),
];

const ORDER = [
  "health", "education", "employment", "housing", "civil-registry", "identity-travel", "social-support", "driving-transport",
  "taxes-payments", "bills-payments", "business", "legal-rights", "family-community", "public-administration", "youth", "professional-development",
];

const SOCIAL_AID = external(
  "social-aid",
  l("Direct social aid", "Aide sociale directe", "الدعم الاجتماعي المباشر"),
  l("Learn about the monthly aid for families and apply.", "Informez-vous sur l'aide mensuelle aux familles et faites la demande.", "تعرف على الدعم الشهري للأسر وقدم الطلب."),
  [DOC.id, DOC.familyBook],
  "https://www.asd.ma/",
);

const EXTRA = { "social-support": [SOCIAL_AID] };

export const CATALOGUE = [...FIRST_CATALOGUE, ...NEW_TOPICS]
  .toSorted((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug))
  .map((category) => ({
    ...category,
    services: [...category.services, ...(EXTRA[category.slug] ?? []), ...(RESTORED[category.slug] ?? []), ...(OFFICIAL[category.slug] ?? [])]
      .map((service) => ({ ...service, ...FACTS[service.slug] })),
  }));
