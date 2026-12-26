/**
 * Building blocks of the catalogue. Requirements are indicative: fees and conditions appear only
 * in facts.js, where each one names the official page it was read on.
 */
export const l = (en, fr, ar) => ({ en, fr, ar });
export const lists = (...items) => ({ en: items.map((i) => i.en), fr: items.map((i) => i.fr), ar: items.map((i) => i.ar) });

const IDARATI = "https://www.idarati.ma/";

export const DOC = {
  id: l("Your national identity card (CNIE)", "Votre carte nationale d'identité (CNIE)", "بطاقتك الوطنية للتعريف الإلكترونية"),
  photo: l("Recent identity photos", "Des photos d'identité récentes", "صور شخصية حديثة"),
  birth: l("A birth certificate extract", "Un extrait d'acte de naissance", "نسخة موجزة من رسم الولادة"),
  address: l("Proof of address", "Un justificatif de domicile", "ما يثبت محل السكنى"),
  familyBook: l("The family booklet", "Le livret de famille", "الدفتر العائلي"),
  oldDocument: l("The document to renew, if you have one", "Le document à renouveler, si vous en avez un", "الوثيقة المراد تجديدها إن وجدت"),
  property: l("The land title number or the property deed", "Le numéro du titre foncier ou l'acte de propriété", "رقم الرسم العقاري أو عقد الملكية"),
  diploma: l("Your diplomas and transcripts", "Vos diplômes et relevés de notes", "شهاداتك وكشوف النقط"),
  school: l("The pupil's Massar code", "Le code Massar de l'élève", "رمز مسار الخاص بالتلميذ"),
  income: l("Proof of income", "Un justificatif de revenus", "ما يثبت الدخل"),
  tax: l("Your tax identifier or the tax notice", "Votre identifiant fiscal ou l'avis d'imposition", "رقمك الضريبي أو الإعلام بالضريبة"),
  vehicle: l("The vehicle registration certificate", "La carte grise du véhicule", "البطاقة الرمادية للمركبة"),
  medical: l("Previous prescriptions or medical reports", "Les ordonnances ou comptes rendus antérieurs", "الوصفات أو التقارير الطبية السابقة"),
  cv: l("An up-to-date CV", "Un CV à jour", "سيرة ذاتية محدثة"),
  act: l("The year and place where the event was registered", "L'année et le lieu d'enregistrement de l'acte", "سنة ومكان تسجيل الرسم"),
};

const STEP = {
  prepare: l("Gather the documents listed above.", "Rassemblez les documents indiqués ci-dessus.", "اجمع الوثائق المذكورة أعلاه."),
  send: l("Fill in the short form and send your request.", "Remplissez le court formulaire et envoyez votre demande.", "املأ الاستمارة القصيرة وأرسل طلبك."),
  follow: l("Follow each step in My requests. We tell you if something is missing.", "Suivez chaque étape dans Mes demandes. Nous vous prévenons s'il manque quelque chose.", "تتبع كل مرحلة في طلباتي. نخبرك إذا كان هناك شيء ناقص."),
  site: l("Open the official website with the button on this page.", "Ouvrez le site officiel avec le bouton de cette page.", "افتح الموقع الرسمي من الزر الموجود في هذه الصفحة."),
  siteDo: l("Sign in there and complete the procedure.", "Connectez-vous et effectuez la démarche.", "سجل الدخول هناك وأكمل الإجراء."),
};
const REQUEST_STEPS = lists(STEP.prepare, STEP.send, STEP.follow);
const SITE_STEPS = lists(STEP.prepare, STEP.site, STEP.siteDo);

export const request = (slug, name, summary, documents, officialUrl = IDARATI) => ({
  slug, name, summary, requirements: lists(...documents), steps: REQUEST_STEPS, officialUrl, isRequestable: true,
});
/** Handled entirely on an official website (payments, declarations): M3ak only explains and links. */
export const external = (slug, name, summary, documents, officialUrl) => ({
  ...request(slug, name, summary, documents, officialUrl), steps: SITE_STEPS, isRequestable: false,
});
