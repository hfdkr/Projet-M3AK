/**
 * What was checked on official websites, and when. This is the only place where fees, conditions
 * and contacts enter the catalogue, so a yearly review means reading this file again.
 *
 * verified(...)  the facts below were read on the page given as a source
 * general(...)   the official website exists and was reached; the text is a general explanation
 * Anything else  stays PENDING: the official site was closed, blocked or silent on that day
 * docs/SERVICE_CATALOGUE_SOURCES.md records the result of every check.
 */
import { l, lists } from "./build.js";

export const CHECKED_ON = new Date("2026-12-26");

const source = (title, url) => ({ title, url });
const MAROC_SOCIAL = source("Maroc.ma, politique sociale", "https://maroc.ma/ar/الدعم-الاجتماعي");
const MAROC_DIGITAL = source("Maroc.ma, services numériques", "https://maroc.ma/ar/الخدمات-الرقمية/العموم");
const NARSA_LICENCE = source("NARSA Services, permis de conduire", "https://khadamatnarsa.ma/fr/services/permis-de-conduire");
const NARSA_ROKHSATI = source("NARSA, E-Rokhsati (24/11/2026)", "https://www.narsa.ma/fr/e-rokhsati-dematerialisation-des-procedures-du-renouvellement-et-du-duplicata-des-permis-de");
const NARSA_VEHICLE = source("NARSA Services, carte grise", "https://khadamatnarsa.ma/fr/services/carte-grise");
const ANCFCC = source("ANCFCC", "https://www.ancfcc.gov.ma/");
const ANAPEC = source("ANAPEC", "https://anapec.ma/");

const verified = (sources, facts = {}) => ({ trust: "VERIFIED", verifiedAt: CHECKED_ON, sources: [sources].flat(), ...facts });
const general = (...sources) => ({ trust: "GENERAL", sources });

const CIVIL = general(MAROC_DIGITAL, source("Collectivités territoriales", "https://www.collectivites-territoriales.gov.ma/"));

export const FACTS = {
  // Civil registry
  "birth-certificate": general(MAROC_DIGITAL, source("Watiqa", "https://www.watiqa.ma/")),
  "marriage-certificate": CIVIL,
  "death-certificate": CIVIL,
  "residence-certificate": CIVIL,
  "family-booklet": CIVIL,
  "civil-status-correction": CIVIL,
  "civil-status-archive": CIVIL,

  // Identity and travel
  "national-id-card": general(source("DGSN, portail CNIE", "https://www.cnie.ma/")),
  passport: verified([MAROC_DIGITAL, source("Passeport.ma", "https://www.passeport.ma/ar")], {
    audience: l("Moroccan citizens", "Les citoyens marocains", "المواطنون المغاربة"),
    steps: lists(
      l("Fill in the biometric passport application on passeport.ma, the Ministry of the Interior's website.", "Remplissez la demande de passeport biométrique sur passeport.ma, le site du ministère de l'Intérieur.", "عبئ طلب جواز السفر البيومتري في موقع passeport.ma التابع لوزارة الداخلية."),
      l("Check there which documents to bring and where to file them.", "Vérifiez-y les pièces à apporter et le lieu de dépôt.", "تحقق هناك من الوثائق المطلوبة ومكان إيداعها."),
      l("You can also send a request here to prepare your file.", "Vous pouvez aussi envoyer une demande ici pour préparer votre dossier.", "يمكنك أيضا إرسال طلب هنا لتحضير ملفك."),
    ),
  }),
  "consular-services": general(MAROC_DIGITAL),

  // Housing
  "housing-aid": verified([MAROC_SOCIAL, MAROC_DIGITAL], {
    officialUrl: "https://www.daamsakane.ma/",
    eligibility: lists(
      l("The home is your main residence.", "Le logement est votre résidence principale.", "السكن مخصص للسكن الرئيسي."),
      l("Its price does not exceed 700,000 dirhams.", "Son prix ne dépasse pas 700 000 dirhams.", "لا يتجاوز ثمنه 700 ألف درهم."),
    ),
    fees: l("The aid can reach 100,000 dirhams.", "L'aide peut atteindre 100 000 dirhams.", "يصل الدعم إلى 100 ألف درهم."),
  }),
  "ownership-certificate": verified(ANCFCC, {
    steps: lists(
      l("Order the certificate online on the ANCFCC website.", "Commandez le certificat en ligne sur le site de l'ANCFCC.", "اطلب الشهادة عبر موقع الوكالة الوطنية للمحافظة العقارية."),
      l("Follow the order with the same service.", "Suivez la commande avec le même service.", "تتبع الطلب بالخدمة نفسها."),
      l("Anyone who receives the certificate can check there that it is genuine.", "Toute personne qui reçoit le certificat peut y vérifier son authenticité.", "يمكن لكل من يتوصل بالشهادة أن يتحقق هناك من صحتها."),
    ),
  }),
  "cadastral-plan": verified(ANCFCC, {
    steps: lists(
      l("Order the plan online on the ANCFCC website.", "Commandez le plan en ligne sur le site de l'ANCFCC.", "اطلب التصميم عبر موقع الوكالة الوطنية للمحافظة العقارية."),
      l("Follow the order, then check the document you receive.", "Suivez la commande, puis vérifiez le document reçu.", "تتبع الطلب ثم تحقق من الوثيقة التي توصلت بها."),
    ),
  }),
  mohafadati: general(ANCFCC),
  "building-permit": general(source("Rokhas", "https://www.rokhas.ma/")),

  // Education
  "student-scholarship": general(MAROC_DIGITAL, source("Minhaty", "https://www.minhaty.ma/")),
  "university-pre-registration": general(source("Cursus Sup", "https://www.cursussup.gov.ma/")),
  "school-enrolment": general(source("Ministère de l'Éducation nationale", "https://www.men.gov.ma/")),
  "baccalaureate-certificate": general(source("Ministère de l'Éducation nationale", "https://www.men.gov.ma/")),
  "diploma-equivalence": general(source("Ministère de l'Enseignement supérieur", "https://www.enssup.gov.ma/")),
  "free-candidate-baccalaureate": general(MAROC_DIGITAL),

  // Employment
  "public-exam-application": verified([source("Emploi-public.ma", "https://www.emploi-public.ma/fr/"), MAROC_DIGITAL], {
    officialUrl: "https://www.emploi-public.ma/fr/",
    steps: lists(
      l("Browse the open competitions on emploi-public.ma. Each one shows the administration, the number of posts and the closing date.", "Parcourez les concours ouverts sur emploi-public.ma. Chacun indique l'administration, le nombre de postes et la date limite.", "تصفح المباريات المفتوحة في emploi-public.ma. تبين كل مباراة الإدارة وعدد المناصب وآخر أجل للترشيح."),
      l("Create an alert for the administrations you follow.", "Créez une alerte pour les administrations que vous suivez.", "أنشئ تنبيها للإدارات التي تهمك."),
      l("Apply before the closing date. Some competitions accept online applications.", "Postulez avant la date limite. Certains concours acceptent le dépôt en ligne.", "ترشح قبل آخر أجل. تقبل بعض المباريات الترشيح الإلكتروني."),
    ),
  }),
  "job-search-support": general(ANAPEC),
  "work-abroad": general(ANAPEC),
  "training-integration-contract": verified(ANAPEC, {
    audience: l("Job seekers, with or without a diploma", "Les chercheurs d'emploi, diplômés ou non", "الباحثون عن شغل، بشهادة أو بدونها"),
    eligibility: lists(
      l("The contract lasts 12 months at most (law 51.25).", "Le contrat dure 12 mois au maximum (loi n° 51.25).", "لا تتجاوز مدة العقد 12 شهرا (القانون رقم 51.25)."),
      l("The employer pays an allowance, capped at 6,000 dirhams a month.", "L'employeur verse une indemnité, plafonnée à 6 000 dirhams par mois.", "يؤدي المشغل تعويضا لا يتجاوز 6000 درهم في الشهر."),
      l("The State pays the compulsory health cover (AMO).", "L'État prend en charge l'assurance maladie obligatoire (AMO).", "تتحمل الدولة التأمين الإجباري عن المرض."),
    ),
  }),

  // Health
  "medical-appointment": verified(source("Mawiidi, ministère de la Santé", "https://www.mawiidi.ma/"), {
    officialUrl: "https://www.mawiidi.ma/",
    audience: l("Anyone who needs an appointment in a public hospital", "Toute personne ayant besoin d'un rendez-vous dans un hôpital public", "كل من يحتاج موعدا في مستشفى عمومي"),
    contact: { phone: "+212537761025", email: "Contact@sante.gov.ma" },
    steps: lists(
      l("On mawiidi.ma, choose the service you need.", "Sur mawiidi.ma, choisissez le service souhaité.", "في موقع mawiidi.ma اختر الخدمة التي تحتاجها."),
      l("Choose a date and a time.", "Choisissez une date et une heure.", "اختر التاريخ والوقت."),
      l("Fill in the verification form and confirm.", "Remplissez le formulaire de vérification et confirmez.", "املأ نموذج التحقق ثم أكد الحجز."),
      l("Keep the appointment code: you need it to follow or cancel.", "Gardez le code du rendez-vous : il sert à le suivre ou à l'annuler.", "احتفظ برمز الموعد لتتبعه أو إلغائه."),
    ),
  }),
  "tele-consultation": general(source("Ministère de la Santé", "https://www.sante.gov.ma/")),
  "home-visit": general(source("Ministère de la Santé", "https://www.sante.gov.ma/")),
  "health-cover": verified(MAROC_SOCIAL, {
    audience: l("People who cannot pay health insurance contributions", "Les personnes qui ne peuvent pas payer les cotisations", "الأشخاص غير القادرين على تحمل واجبات الاشتراك"),
    eligibility: lists(
      l("Be registered in the National Population Register (RNP) and the Unified Social Registry (RSU).", "Être inscrit au Registre national de la population (RNP) et au Registre social unifié (RSU).", "التسجيل في السجل الوطني للسكان والسجل الاجتماعي الموحد."),
      l("Have a social index that meets the programme's threshold.", "Avoir un indice social conforme au seuil du programme.", "أن يستوفي المؤشر الاجتماعي عتبة البرنامج."),
    ),
  }),
  "care-reimbursement": general(MAROC_DIGITAL),

  // Social support, family
  "social-aid": verified(MAROC_SOCIAL, {
    audience: l("Households in a vulnerable situation, with or without children", "Les ménages en situation de précarité, avec ou sans enfants", "الأسر في وضعية هشاشة، لديها أطفال أو بدونهم"),
    eligibility: lists(
      l("Be registered in the RNP, then in the RSU.", "Être inscrit au RNP, puis au RSU.", "التسجيل في السجل الوطني للسكان ثم في السجل الاجتماعي الموحد."),
      l("Have a social index that meets the programme's threshold.", "Avoir un indice social conforme au seuil du programme.", "أن يستوفي المؤشر الاجتماعي عتبة البرنامج."),
    ),
    fees: l("The flat-rate allowance is 500 dirhams a month. Families with children can receive further allowances for childhood, birth and the start of the school year.", "L'aide forfaitaire est de 500 dirhams par mois. Les familles avec enfants peuvent recevoir d'autres aides : enfance, naissance et rentrée scolaire.", "الإعانة الجزافية 500 درهم شهريا. ويمكن للأسر التي لديها أطفال الاستفادة من إعانات أخرى مرتبطة بالطفولة والولادة والدخول المدرسي."),
  }),
  "social-registry": verified(MAROC_SOCIAL),
  "widow-support": verified(MAROC_SOCIAL, {
    eligibility: lists(l("The programme is being merged with the Unified Social Registry, so register there first.", "Le programme est en cours d'intégration au Registre social unifié : inscrivez-vous-y d'abord.", "يندمج البرنامج حاليا مع السجل الاجتماعي الموحد، لذلك ابدأ بالتسجيل فيه.")),
  }),
  "disability-support": verified(MAROC_SOCIAL, {
    eligibility: lists(
      l("Covers four areas: equipment, schooling, professional life and equipped centres.", "Couvre quatre domaines : appareillage, scolarisation, vie professionnelle et centres équipés.", "يشمل أربعة محاور: الأجهزة والتمدرس والتشجيع المهني وتهيئة المراكز."),
    ),
  }),
  "learn-arabic-online": general(MAROC_DIGITAL),

  // Driving
  "driving-licence": verified([NARSA_LICENCE, NARSA_ROKHSATI], {
    officialUrl: "https://e-rokhsati.narsa.gov.ma",
    eligibility: lists(
      l("Drivers over 65 renew their medical examination every two years.", "Les conducteurs de plus de 65 ans renouvellent leur visite médicale tous les deux ans.", "يجدد السائقون الذين تجاوزوا 65 سنة الفحص الطبي كل سنتين."),
      l("Report a change of address within one month. The card itself does not change.", "Signalez un changement d'adresse dans un délai d'un mois. Le permis lui-même ne change pas.", "صرّح بتغيير العنوان داخل أجل شهر. لا يتغير حامل الرخصة."),
    ),
    steps: lists(
      l("For a renewal or a replacement, open E-Rokhsati, the NARSA platform.", "Pour un renouvellement ou un duplicata, ouvrez E-Rokhsati, la plateforme de la NARSA.", "للتجديد أو النظير افتح E-Rokhsati منصة الوكالة الوطنية للسلامة الطرقية."),
      l("Prove your identity with the DGSN app Mon e-ID.", "Prouvez votre identité avec l'application Mon e-ID de la DGSN.", "أثبت هويتك بتطبيق Mon e-ID التابع للأمن الوطني."),
      l("Pay online and send the file. You travel once only, to collect the licence at the agency you chose.", "Payez en ligne et envoyez le dossier. Un seul déplacement suffit, pour retirer le permis à l'agence choisie.", "أدِّ إلكترونيا وأرسل الملف. تنتقل مرة واحدة فقط لسحب الرخصة من الوكالة التي اخترتها."),
    ),
  }),
  "first-driving-licence": verified(NARSA_LICENCE, {
    audience: l("Moroccans, and foreigners living legally in Morocco", "Les Marocains, et les étrangers résidant légalement au Maroc", "المغاربة والأجانب المقيمون بصفة قانونية في المغرب"),
    eligibility: lists(l("There are 9 licence categories. The legal age and the documents depend on the category.", "Il existe 9 catégories de permis. L'âge légal et les justificatifs dépendent de la catégorie.", "توجد 9 أصناف من الرخص. يختلف السن القانوني والوثائق حسب الصنف.")),
  }),
  "vehicle-registration": verified(NARSA_VEHICLE, {
    officialUrl: "https://khadamatnarsa.ma/fr/services/carte-grise",
    eligibility: lists(
      l("The registration file of a new vehicle is submitted within 30 days, by the dealer or by the credit company.", "Le dossier d'immatriculation d'un véhicule neuf est déposé sous 30 jours, par le vendeur ou l'organisme de crédit.", "يودع ملف تسجيل المركبة الجديدة داخل 30 يوما من طرف البائع أو مؤسسة التمويل."),
      l("The certificate is valid for ten years.", "Le certificat est valable dix ans.", "البطاقة صالحة لمدة عشر سنوات."),
    ),
  }),
  "train-travel": general(source("ONCF", "https://www.oncf.ma/fr")),

  // Taxes, bills
  "income-tax": general(source("Direction générale des impôts", "https://www.tax.gov.ma/")),
  "vehicle-tax": general(source("Direction générale des impôts", "https://www.tax.gov.ma/")),
  "utility-bills": general(source("ONEE", "https://www.onee.ma/fr")),
  "traffic-fines": general(source("NARSA", "https://www.narsa.ma/fr")),
  insurance: general(source("ACAPS", "https://www.acaps.ma/fr")),
  subscriptions: general(source("ONCF", "https://www.oncf.ma/fr")),

  // Business
  "company-creation": verified(source("DirectEntreprise", "https://www.directentreprise.ma/")),
  "auto-entrepreneur": general(ANAPEC),
  "commercial-name-trademark": general(source("OMPIC", "https://www.ompic.ma/")),
  "business-financing": general(source("Tamwilcom", "https://www.tamwilcom.ma/")),
  "investment-centre": general(source("CRI-Invest", "https://www.cri-invest.ma/")),

  // Law and administration
  "criminal-record": verified(source("Ministère de la Justice, casier judiciaire", "https://casierjudiciaire.justice.gov.ma/"), {
    contact: { phone: "+212537213737" },
    eligibility: lists(l("To receive it by email you need a phone with NFC and your national identity card.", "Pour le recevoir par e-mail, il faut un téléphone NFC et votre carte nationale d'identité.", "للتوصل به عبر البريد الإلكتروني يلزم هاتف مجهز بتقنية NFC والبطاقة الوطنية.")),
    fees: l("Free by email. By registered post: 25 dirhams in Morocco, 40 dirhams abroad.", "Gratuit par e-mail. Par courrier recommandé : 25 dirhams au Maroc, 40 dirhams à l'étranger.", "مجاني عبر البريد الإلكتروني. بالبريد المضمون: 25 درهما داخل المغرب و40 درهما خارجه."),
  }),
  "court-cases": general(source("Mahakim", "https://www.mahakim.ma/")),
  "legal-texts": general(source("Adala", "https://adala.justice.gov.ma/")),
  "public-complaint": verified(source("Portail national des réclamations", "https://www.chikaya.ma/"), {
    contact: { phone: "3737" },
    audience: l("Anyone who had difficulty with a public service", "Toute personne ayant rencontré une difficulté avec un service public", "كل من واجه صعوبة مع خدمة عمومية"),
  }),
  "official-procedures": general(source("Idarati", "https://www.idarati.ma/"), MAROC_DIGITAL),
  "civil-pension-estimate": general(MAROC_DIGITAL),
  "local-authority-registration": general(source("Collectivités territoriales", "https://www.collectivites-territoriales.gov.ma/")),

  // Youth, professional development
  "youth-pass": verified(source("Pass Jeunes", "https://passjeunes.ma/fr"), {
    audience: l("Young Moroccans, and young foreigners living in Morocco", "Les jeunes Marocains, et les jeunes étrangers résidant au Maroc", "الشباب المغاربة والأجانب المقيمون في المغرب"),
    eligibility: lists(l("Be between 16 and 30 years old.", "Avoir entre 16 et 30 ans.", "أن يتراوح عمرك بين 16 و30 سنة.")),
    fees: l("Free", "Gratuit", "مجاني"),
  }),
  "study-abroad-scholarship": general(MAROC_DIGITAL),
  "taehil-training": verified(ANAPEC, {
    eligibility: lists(l("Three forms: contract-based training for a job, support for emerging sectors, and qualifying or retraining courses.", "Trois formes : formation contractualisée pour l'emploi, appui aux secteurs émergents, et formation qualifiante ou de reconversion.", "ثلاث آليات: التكوين التعاقدي من أجل التشغيل ودعم القطاعات الناشئة والتكوين التأهيلي أو التحويلي.")),
  }),
  "kafaat-programme": verified(ANAPEC),
  "apprenticeship-training": general(ANAPEC),
};
