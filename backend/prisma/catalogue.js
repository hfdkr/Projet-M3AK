/**
 * Starting catalogue, taken from the services shown by M3ak 1.x.
 * Requirements are indicative and carry no fees or deadlines: those change, and only the
 * administration can state them. `officialUrl` points to the site that has the final word.
 */
const l = (en, fr, ar) => ({ en, fr, ar });
const lists = (...items) => ({ en: items.map((i) => i.en), fr: items.map((i) => i.fr), ar: items.map((i) => i.ar) });

const IDARATI = "https://www.idarati.ma/";

const DOC = {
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

const request = (slug, name, summary, documents, officialUrl = IDARATI) => ({
  slug, name, summary, requirements: lists(...documents), steps: REQUEST_STEPS, officialUrl, isRequestable: true,
});
/** Handled entirely on an official website (payments, declarations): M3ak only explains and links. */
const external = (slug, name, summary, documents, officialUrl) => ({
  ...request(slug, name, summary, documents, officialUrl), steps: SITE_STEPS, isRequestable: false,
});

export const CATALOGUE = [
  {
    slug: "civil-registry", icon: "registry",
    name: l("Civil registry", "État civil", "الحالة المدنية"),
    description: l("Birth, marriage, death and residence certificates.", "Actes de naissance, de mariage, de décès et certificats de résidence.", "رسوم الولادة والزواج والوفاة وشهادات السكنى."),
    services: [
      request("birth-certificate", l("Birth certificate", "Acte de naissance", "رسم الولادة"), l("Ask for a full copy or an extract of a birth certificate.", "Demandez une copie intégrale ou un extrait d'acte de naissance.", "اطلب نسخة كاملة أو موجزة من رسم الولادة."), [DOC.id, DOC.act]),
      request("marriage-certificate", l("Marriage certificate", "Acte de mariage", "رسم الزواج"), l("Get a certificate of marriage for your administrative steps.", "Obtenez un acte de mariage pour vos démarches administratives.", "احصل على رسم الزواج لإجراءاتك الإدارية."), [DOC.id, DOC.familyBook]),
      request("death-certificate", l("Death certificate", "Acte de décès", "رسم الوفاة"), l("Request a death certificate for legal and inheritance matters.", "Demandez un acte de décès pour les démarches légales et de succession.", "اطلب رسم الوفاة للإجراءات القانونية والإرث."), [DOC.id, DOC.act]),
      request("residence-certificate", l("Residence certificate", "Certificat de résidence", "شهادة السكنى"), l("Prove where you live to a bank or an administration.", "Justifiez votre domicile auprès d'une banque ou d'une administration.", "أثبت محل سكناك لدى بنك أو إدارة."), [DOC.id, DOC.address]),
      request("family-booklet", l("Family booklet", "Livret de famille", "الدفتر العائلي"), l("Get, update or replace your family booklet.", "Obtenez, mettez à jour ou remplacez votre livret de famille.", "احصل على دفترك العائلي أو قم بتحيينه أو تعويضه."), [DOC.id, DOC.birth]),
      request("civil-status-correction", l("Name or record correction", "Rectification d'état civil", "إصلاح بيانات الحالة المدنية"), l("Fix a mistake in a name, a date or a civil record.", "Corrigez une erreur de nom, de date ou d'acte d'état civil.", "صحح خطأ في اسم أو تاريخ أو رسم من رسوم الحالة المدنية."), [DOC.id, DOC.birth]),
    ],
  },
  {
    slug: "identity-travel", icon: "identity",
    name: l("Identity and travel", "Identité et voyage", "الهوية والسفر"),
    description: l("National identity card, passport and residence permit.", "Carte nationale, passeport et carte de séjour.", "البطاقة الوطنية وجواز السفر وبطاقة الإقامة."),
    services: [
      request("national-id-card", l("National identity card (CNIE)", "Carte nationale (CNIE)", "البطاقة الوطنية للتعريف"), l("Prepare a first card, a renewal or a replacement.", "Préparez une première carte, un renouvellement ou un remplacement.", "حضّر طلب بطاقة أولى أو تجديد أو تعويض."), [DOC.birth, DOC.address, DOC.photo, DOC.oldDocument], "https://www.cnie.ma/"),
      request("passport", l("Biometric passport", "Passeport biométrique", "جواز السفر البيومتري"), l("Prepare a new passport or renew the one you have.", "Préparez un nouveau passeport ou renouvelez l'ancien.", "حضّر جواز سفر جديد أو جدد جوازك الحالي."), [DOC.id, DOC.photo, DOC.oldDocument], "https://www.passeport.ma/"),
      request("residence-permit", l("Residence permit", "Carte de séjour", "بطاقة الإقامة"), l("First application or renewal, for foreign residents.", "Première demande ou renouvellement, pour les résidents étrangers.", "طلب أول أو تجديد للمقيمين الأجانب."), [l("Your valid passport", "Votre passeport en cours de validité", "جواز سفرك الساري"), DOC.address, DOC.income, DOC.photo]),
    ],
  },
  {
    slug: "housing", icon: "housing",
    name: l("Housing and property", "Logement et propriété", "السكن والعقار"),
    description: l("Housing aid, land titles, building permits and leases.", "Aide au logement, titres fonciers, permis de construire et baux.", "دعم السكن والرسوم العقارية ورخص البناء وعقود الكراء."),
    services: [
      request("housing-aid", l("Direct housing aid (Daam Sakane)", "Aide directe au logement (Daam Sakane)", "الدعم المباشر للسكن (دعم سكن)"), l("Understand the State aid for buying a main home and prepare your file.", "Comprenez l'aide de l'État pour l'achat d'une résidence principale et préparez votre dossier.", "تعرف على دعم الدولة لاقتناء سكن رئيسي وحضّر ملفك."), [DOC.id, DOC.income, l("The preliminary sale agreement", "Le compromis de vente", "الوعد بالبيع")]),
      request("ownership-certificate", l("Ownership certificate", "Certificat de propriété", "شهادة الملكية"), l("Request the official certificate of a registered property.", "Demandez le certificat officiel d'un bien immatriculé.", "اطلب الشهادة الرسمية لعقار محفظ."), [DOC.id, DOC.property], "https://www.ancfcc.gov.ma/"),
      request("building-permit", l("Building or renovation permit", "Permis de construire ou de rénover", "رخصة البناء أو الإصلاح"), l("Prepare a permit application before starting work.", "Préparez une demande d'autorisation avant de commencer les travaux.", "حضّر طلب الترخيص قبل بدء الأشغال."), [DOC.id, DOC.property, l("The architect's plans", "Les plans de l'architecte", "تصاميم المهندس المعماري")], "https://www.rokhas.ma/"),
      request("lease-registration", l("Lease agreement", "Contrat de bail", "عقد الكراء"), l("Prepare and register a rental contract that protects both parties.", "Préparez et enregistrez un bail qui protège les deux parties.", "حضّر وسجل عقد كراء يحمي الطرفين."), [DOC.id, DOC.property]),
    ],
  },
  {
    slug: "education", icon: "education",
    name: l("Education", "Éducation", "التعليم"),
    description: l("School enrolment, scholarships, diplomas and training.", "Inscription scolaire, bourses, diplômes et formation.", "التسجيل المدرسي والمنح والشهادات والتكوين."),
    services: [
      request("school-enrolment", l("School enrolment or transfer", "Inscription ou transfert scolaire", "التسجيل أو الانتقال المدرسي"), l("Enrol a pupil in a public school or change schools.", "Inscrivez un élève dans une école publique ou changez d'établissement.", "سجل تلميذا في مدرسة عمومية أو غيّر المؤسسة."), [DOC.birth, DOC.address, DOC.school]),
      request("student-scholarship", l("Student grant (Minhaty)", "Bourse d'études (Minhaty)", "المنحة الدراسية (منحتي)"), l("Prepare your application for a higher-education grant.", "Préparez votre demande de bourse d'enseignement supérieur.", "حضّر طلب منحة التعليم العالي."), [DOC.id, DOC.school, DOC.income], "https://www.minhaty.ma/"),
      request("diploma-equivalence", l("Diploma equivalence", "Équivalence de diplôme", "معادلة الشهادات"), l("Have a foreign diploma recognised in Morocco.", "Faites reconnaître un diplôme étranger au Maroc.", "احصل على الاعتراف بشهادة أجنبية في المغرب."), [DOC.id, DOC.diploma]),
      request("vocational-training", l("Vocational training (OFPPT)", "Formation professionnelle (OFPPT)", "التكوين المهني"), l("Find a course and prepare your registration.", "Trouvez une formation et préparez votre inscription.", "ابحث عن تكوين وحضّر تسجيلك."), [DOC.id, DOC.diploma], "https://www.myway.ac.ma/"),
    ],
  },
  {
    slug: "employment", icon: "employment",
    name: l("Employment", "Emploi", "التشغيل"),
    description: l("Job search support, public exams and social security.", "Aide à la recherche d'emploi, concours publics et sécurité sociale.", "المساعدة في البحث عن عمل والمباريات العمومية والضمان الاجتماعي."),
    services: [
      request("job-search-support", l("Job search support", "Accompagnement à la recherche d'emploi", "المواكبة في البحث عن عمل"), l("Get help with your CV and with registering at ANAPEC.", "Faites-vous aider pour votre CV et votre inscription à l'ANAPEC.", "احصل على مساعدة في سيرتك الذاتية والتسجيل لدى أنابيك."), [DOC.id, DOC.cv, DOC.diploma], "https://anapec.ma/"),
      request("public-exam-application", l("Public service exams", "Concours de la fonction publique", "مباريات الوظيفة العمومية"), l("Check what a civil-service exam application must contain.", "Vérifiez ce que doit contenir une candidature à un concours public.", "تحقق مما يجب أن يتضمنه ملف الترشح لمباراة عمومية."), [DOC.id, DOC.diploma, DOC.cv]),
      external("social-security", l("Social security (CNSS)", "Sécurité sociale (CNSS)", "الضمان الاجتماعي"), l("See your declared salaries, family allowances and refunds.", "Consultez vos salaires déclarés, allocations familiales et remboursements.", "اطلع على أجورك المصرح بها والتعويضات العائلية والاسترجاعات."), [l("Your CNSS number", "Votre numéro CNSS", "رقم انخراطك في الصندوق")], "https://www.cnss.ma/"),
    ],
  },
  {
    slug: "health", icon: "health",
    name: l("Health and social support", "Santé et aide sociale", "الصحة والدعم الاجتماعي"),
    description: l("Medical appointments, health cover and social aid.", "Rendez-vous médicaux, couverture santé et aides sociales.", "المواعيد الطبية والتغطية الصحية والدعم الاجتماعي."),
    services: [
      request("medical-appointment", l("Medical appointment", "Rendez-vous médical", "موعد طبي"), l("Ask for an appointment with a general doctor or a specialist.", "Demandez un rendez-vous avec un généraliste ou un spécialiste.", "اطلب موعدا مع طبيب عام أو متخصص."), [DOC.id, DOC.medical], "https://www.sante.gov.ma/"),
      request("home-visit", l("Home care visit", "Visite médicale à domicile", "زيارة طبية منزلية"), l("Ask for care at home when the patient cannot travel.", "Demandez des soins à domicile si le patient ne peut pas se déplacer.", "اطلب الرعاية في المنزل عندما يتعذر على المريض التنقل."), [DOC.id, DOC.address, DOC.medical], "https://www.sante.gov.ma/"),
      external("health-cover", l("Health cover (AMO Tadamon)", "Couverture santé (AMO Tadamon)", "التغطية الصحية (أمو تضامن)"), l("Check whether you can benefit and how to register.", "Vérifiez si vous pouvez en bénéficier et comment vous inscrire.", "تحقق من إمكانية استفادتك وكيفية التسجيل."), [DOC.id], "https://www.amotadamon.ma/"),
      external("social-aid", l("Direct social aid", "Aide sociale directe", "الدعم الاجتماعي المباشر"), l("Learn about the monthly aid for families and apply.", "Informez-vous sur l'aide mensuelle aux familles et faites la demande.", "تعرف على الدعم الشهري للأسر وقدم الطلب."), [DOC.id, DOC.familyBook], "https://www.asd.ma/"),
    ],
  },
  {
    slug: "taxes-payments", icon: "taxes",
    name: l("Taxes and payments", "Impôts et paiements", "الضرائب والأداءات"),
    description: l("Income, property and vehicle taxes, on the official sites.", "Impôts sur le revenu, taxes foncières et vignette, sur les sites officiels.", "الضريبة على الدخل والسكن والمركبات عبر المواقع الرسمية."),
    services: [
      external("income-tax", l("Income tax and VAT", "Impôt sur le revenu et TVA", "الضريبة على الدخل والقيمة المضافة"), l("Declare and pay on the tax administration's site.", "Déclarez et payez sur le site de la Direction générale des impôts.", "صرّح وأدِّ عبر موقع المديرية العامة للضرائب."), [DOC.id, DOC.tax], "https://www.tax.gov.ma/"),
      external("vehicle-tax", l("Annual vehicle tax", "Vignette automobile", "الضريبة السنوية على المركبات"), l("Find where to pay the yearly tax on your vehicle.", "Trouvez où payer la taxe annuelle de votre véhicule.", "اعرف أين تؤدي الضريبة السنوية على مركبتك."), [DOC.vehicle], "https://www.tax.gov.ma/"),
      external("local-taxes", l("Housing and local taxes", "Taxe d'habitation et taxes locales", "ضريبة السكن والرسوم المحلية"), l("Check and pay the taxes collected by the General Treasury.", "Consultez et payez les taxes recouvrées par la Trésorerie générale.", "اطلع على الرسوم التي تستخلصها الخزينة العامة وأدِّها."), [DOC.tax], "https://www.tgr.gov.ma/"),
    ],
  },
  {
    slug: "driving-transport", icon: "transport",
    name: l("Driving and vehicles", "Conduite et véhicules", "السياقة والمركبات"),
    description: l("Driving licence and vehicle registration.", "Permis de conduire et carte grise.", "رخصة السياقة والبطاقة الرمادية."),
    services: [
      request("driving-licence", l("Driving licence", "Permis de conduire", "رخصة السياقة"), l("Renew, replace or exchange a driving licence.", "Renouvelez, remplacez ou échangez un permis de conduire.", "جدد رخصة السياقة أو عوضها أو استبدلها."), [DOC.id, DOC.photo, DOC.oldDocument, l("A medical certificate", "Un certificat médical", "شهادة طبية")]),
      request("vehicle-registration", l("Vehicle registration", "Carte grise", "البطاقة الرمادية"), l("Register a vehicle or transfer it to a new owner.", "Immatriculez un véhicule ou changez de propriétaire.", "سجل مركبة أو انقل ملكيتها."), [DOC.id, DOC.vehicle, l("The sale contract", "Le contrat de vente", "عقد البيع")]),
    ],
  },
];
