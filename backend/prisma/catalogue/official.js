/** Services added in 2.0. Each one exists on the official website it links to. */
import { DOC, external, l, lists } from "./build.js";

const nothing = l("Nothing to prepare", "Rien à préparer", "لا شيء للتحضير");
const steps = (service, ...items) => ({ ...service, steps: lists(...items) });

export const OFFICIAL = {
  education: [
    external("free-candidate-baccalaureate", l("Baccalaureate as a free candidate", "Baccalauréat en candidat libre", "البكالوريا للمترشحين الأحرار"), l("Apply to sit the baccalaureate without being enrolled in a school.", "Candidatez au baccalauréat sans être inscrit dans un établissement.", "ترشح لاجتياز البكالوريا دون أن تكون مسجلا في مؤسسة."), [DOC.id], "https://candidaturesbac.men.gov.ma/FrontPage"),
  ],
  health: [
    external("care-reimbursement", l("Health reimbursements and allowances", "Remboursements et indemnités", "التعويضات عن المرض والاسترجاعات"), l("Send your claims to the CNSS online with Taawidaty.", "Envoyez vos demandes à la CNSS en ligne avec Taawidaty.", "أرسل طلباتك إلى الصندوق الوطني للضمان الاجتماعي عبر منصة تعويضاتي."), [l("Your CNSS number", "Votre numéro CNSS", "رقم انخراطك في الصندوق"), l("Prescriptions and care receipts", "Les ordonnances et justificatifs de soins", "الوصفات ووثائق العلاج")], "https://www.cnss.ma/"),
  ],
  employment: [
    external("training-integration-contract", l("Training and integration contract", "Contrat de stage de formation-insertion", "عقد التدريب من أجل الإدماج"), l("A first paid experience in a company, with or without a diploma.", "Une première expérience indemnisée en entreprise, avec ou sans diplôme.", "تجربة أولى بتعويض داخل مقاولة، بشهادة أو بدونها."), [DOC.id, DOC.cv], "https://anapec.ma/"),
    external("work-abroad", l("Work abroad", "Travailler à l'étranger", "العمل في الخارج"), l("International placement offers and country guides from ANAPEC.", "Offres de placement à l'international et guides pays de l'ANAPEC.", "عروض التشغيل الدولية ودلائل البلدان لدى أنابيك."), [DOC.id, DOC.cv], "https://anapec.ma/"),
  ],
  housing: [
    external("cadastral-plan", l("Cadastral plan", "Plan cadastral", "التصميم العقاري"), l("Order, follow and check the plan of a registered property.", "Commandez, suivez et vérifiez le plan d'un bien immatriculé.", "اطلب تصميم عقار محفظ وتتبعه وتحقق منه."), [l("The land title number", "Le numéro du titre foncier", "رقم الرسم العقاري")], "https://www.ancfcc.gov.ma/"),
  ],
  "identity-travel": [
    external("consular-services", l("Consular services", "Services consulaires", "الخدمات القنصلية"), l("Procedures at Moroccan consulates, for people living abroad.", "Les démarches dans les consulats du Maroc, pour les personnes vivant à l'étranger.", "الإجراءات لدى قنصليات المغرب، للمقيمين بالخارج."), [DOC.id], "https://consulat.ma/"),
  ],
  "driving-transport": [
    external("first-driving-licence", l("First driving licence", "Premier permis de conduire", "رخصة السياقة لأول مرة"), l("Choose a licence category and prepare for the exam.", "Choisissez une catégorie de permis et préparez l'examen.", "اختر صنف الرخصة وحضّر للامتحان."), [DOC.id, DOC.photo, l("A medical certificate", "Un certificat médical", "شهادة طبية")], "https://khadamatnarsa.ma/fr/services/permis-de-conduire"),
    external("train-travel", l("Train tickets and timetables", "Billets et horaires de train", "تذاكر القطار ومواقيته"), l("Look up trains and buy tickets from the national railway.", "Consultez les trains et achetez vos billets auprès de l'ONCF.", "اطلع على القطارات واشترِ تذاكرك لدى المكتب الوطني للسكك الحديدية."), [nothing], "https://www.oncf.ma/fr"),
  ],
  "social-support": [
    steps(
      external("social-registry", l("Social registry (RNP and RSU)", "Registre social (RNP et RSU)", "السجل الاجتماعي (السجل الوطني للسكان والسجل الاجتماعي الموحد)"), l("The first door to most social aid: register each person, then the household.", "La première porte vers la plupart des aides : inscrivez chaque personne, puis le ménage.", "الباب الأول لأغلب أنواع الدعم: سجل كل فرد ثم الأسرة."), [DOC.id, DOC.familyBook, DOC.address], "https://www.rsu.ma/"),
      l("Register each person in the National Population Register (rnp.ma) to get a digital civil and social identifier.", "Inscrivez chaque personne au Registre national de la population (rnp.ma) pour obtenir l'identifiant digital civil et social.", "سجل كل فرد في السجل الوطني للسكان (rnp.ma) للحصول على المعرف الرقمي المدني والاجتماعي."),
      l("Register the household in the Unified Social Registry (rsu.ma), which calculates its social index.", "Inscrivez le ménage au Registre social unifié (rsu.ma), qui calcule son indice social.", "سجل الأسرة في السجل الاجتماعي الموحد (rsu.ma) الذي يحتسب مؤشرها الاجتماعي."),
      l("The index is compared with the threshold of each programme.", "L'indice est comparé au seuil de chaque programme.", "يقارن المؤشر بعتبة كل برنامج."),
      l("If you qualify, the aid or the cover is activated.", "Si vous y avez droit, l'aide ou la couverture est activée.", "إذا كنت مستحقا يتم صرف الدعم أو تفعيل التغطية."),
    ),
  ],
  "family-community": [
    external("widow-support", l("Support for widows", "Aide aux veuves", "دعم الأرامل"), l("State support for widows in a vulnerable situation, above all with children at school.", "L'aide de l'État aux veuves en situation de précarité, surtout avec des enfants scolarisés.", "دعم الدولة للأرامل في وضعية هشاشة، خصوصا اللواتي لهن أطفال متمدرسون."), [DOC.id, DOC.familyBook], "https://www.rsu.ma/"),
    external("disability-support", l("Support for people with disabilities", "Aide aux personnes en situation de handicap", "دعم الأشخاص في وضعية إعاقة"), l("Equipment, schooling, help to work and care centres.", "Appareillage, scolarisation, insertion professionnelle et centres d'accueil.", "الأجهزة والتمدرس والإدماج المهني ومراكز الاستقبال."), [DOC.id, l("Medical documents about the disability", "Les documents médicaux relatifs au handicap", "الوثائق الطبية المتعلقة بالإعاقة")], "https://social.gov.ma/"),
    external("learn-arabic-online", l("Learn Arabic online (E-Madrassa)", "Apprendre l'arabe en ligne (E-Madrassa)", "تعلم اللغة العربية عبر الإنترنت (e-madrassa)"), l("The Hassan II Foundation's platform, listed by the State among services for Moroccans abroad.", "La plateforme de la Fondation Hassan II, citée par l'État parmi les services aux Marocains du monde.", "منصة مؤسسة الحسن الثاني، تدرجها الدولة ضمن خدمات المغاربة المقيمين بالخارج."), [nothing], "https://e-madrassa.ma/"),
  ],
  business: [
    steps(
      external("company-creation", l("Create a company online", "Créer une entreprise en ligne", "إنشاء مقاولة عبر الإنترنت"), l("Reserve a name, create the company and file its documents on DirectEntreprise.", "Réservez un nom, créez l'entreprise et déposez ses actes sur DirectEntreprise.", "احجز اسما وأنشئ المقاولة وأودع وثائقها عبر منصة DirectEntreprise."), [DOC.id, l("The name you want for the company", "Le nom souhaité pour l'entreprise", "الاسم المرغوب للمقاولة"), DOC.address], "https://www.directentreprise.ma/"),
      l("Create your account on the platform.", "Créez votre compte sur la plateforme.", "أنشئ حسابك على المنصة."),
      l("Reserve the commercial name.", "Réservez le nom commercial.", "احجز الاسم التجاري."),
      l("Create the company, then validate your information.", "Créez l'entreprise, puis validez vos données.", "أنشئ المقاولة ثم صادق على معطياتك."),
      l("Come back there to change the company or to file its acts.", "Revenez-y pour modifier l'entreprise ou déposer ses actes.", "عد إليها لتعديل المقاولة أو إيداع وثائقها."),
    ),
    external("auto-entrepreneur", l("Self-employed status", "Statut d'auto-entrepreneur", "نظام المقاول الذاتي"), l("Register a small individual activity with a simplified regime.", "Inscrivez une petite activité individuelle avec un régime simplifié.", "سجل نشاطا فرديا صغيرا بنظام مبسط."), [DOC.id, l("A description of your activity", "La description de votre activité", "وصف نشاطك")], "https://anapec.ma/"),
    external("commercial-name-trademark", l("Trademark and company register", "Marque et registre de commerce", "العلامة التجارية والسجل التجاري"), l("Protect a trademark and look up companies with OMPIC.", "Protégez une marque et consultez les entreprises auprès de l'OMPIC.", "احم علامتك التجارية وابحث عن المقاولات لدى المكتب المغربي للملكية الصناعية والتجارية."), [DOC.id], "https://www.ompic.ma/"),
    external("business-financing", l("Loan guarantees for businesses", "Garantie des crédits aux entreprises", "ضمان قروض المقاولات"), l("Public guarantee and co-financing schemes run by Tamwilcom.", "Les dispositifs publics de garantie et de cofinancement gérés par Tamwilcom.", "آليات الضمان والتمويل المشترك العمومية التي تديرها تمويلكم."), [l("Your business plan", "Votre plan d'affaires", "مخطط الأعمال")], "https://www.tamwilcom.ma/"),
    external("investment-centre", l("Regional investment centres", "Centres régionaux d'investissement", "المراكز الجهوية للاستثمار"), l("Submit and follow an investment project in your region.", "Déposez et suivez un projet d'investissement dans votre région.", "أودع مشروعا استثماريا في جهتك وتتبعه."), [DOC.id, l("The file of the project", "Le dossier du projet", "ملف المشروع")], "https://www.cri-invest.ma/"),
  ],
  "legal-rights": [
    steps(
      external("criminal-record", l("Criminal record extract", "Extrait du casier judiciaire", "السجل العدلي"), l("Ask for it online and receive it by email, by registered post or at court.", "Demandez-le en ligne et recevez-le par e-mail, par courrier recommandé ou au tribunal.", "اطلبه عبر الإنترنت وتوصل به بالبريد الإلكتروني أو المضمون أو بالمحكمة."), [DOC.id], "https://casierjudiciaire.justice.gov.ma/"),
      l("Accept the terms, choose your place of birth and fill in the form.", "Acceptez les conditions, choisissez votre lieu de naissance et remplissez le formulaire.", "اقبل شروط الاستخدام واختر مكان الازدياد واملأ الاستمارة."),
      l("Check your information before you send the request.", "Vérifiez vos informations avant d'envoyer la demande.", "تأكد من معلوماتك قبل تقديم الطلب."),
      l("Receive the document the way you chose: email, registered post or court.", "Recevez le document selon votre choix : e-mail, courrier recommandé ou tribunal.", "تسلم الوثيقة بالطريقة التي اخترتها: البريد الإلكتروني أو المضمون أو المحكمة."),
    ),
    external("court-cases", l("Follow a court case", "Suivre une affaire en justice", "تتبع قضية في المحكمة"), l("Look up the progress of a case on the courts' portal, Mahakim.", "Consultez l'avancement d'une affaire sur le portail des tribunaux, Mahakim.", "اطلع على مآل قضية في بوابة محاكم."), [l("The court and the case number", "Le tribunal et le numéro du dossier", "المحكمة ورقم الملف")], "https://www.mahakim.ma/"),
    external("legal-texts", l("Laws and regulations", "Lois et règlements", "القوانين والأنظمة"), l("Read Moroccan legal texts free of charge on Adala, the legal portal of the Ministry of Justice.", "Lisez gratuitement les textes juridiques marocains sur Adala, le portail juridique du ministère de la Justice.", "اقرأ النصوص القانونية المغربية مجانا في عدالة، البوابة القانونية لوزارة العدل."), [nothing], "https://adala.justice.gov.ma/"),
    external("personal-data-rights", l("Your personal data", "Vos données personnelles", "معطياتك الشخصية"), l("Know your rights and complain to the CNDP if your data is misused.", "Connaissez vos droits et saisissez la CNDP en cas d'abus sur vos données.", "اعرف حقوقك وتقدم بشكاية إلى اللجنة الوطنية لحماية المعطيات إذا أسيء استعمال معطياتك."), [l("What happened, when, and with which organisation", "Les faits, la date et l'organisme concerné", "الوقائع والتاريخ والجهة المعنية")], "https://www.cndp.ma/"),
  ],
  "public-administration": [
    steps(
      external("public-complaint", l("Complaint about a public service", "Réclamation sur un service public", "شكاية بشأن خدمة عمومية"), l("Send a complaint, a remark or a suggestion on the national portal Chikaya, and follow the answer.", "Déposez une réclamation, une observation ou une suggestion sur le portail national Chikaya, et suivez la réponse.", "قدم شكاية أو ملاحظة أو اقتراحا في البوابة الوطنية للشكايات وتتبع الجواب."), [l("What happened and with which administration", "Les faits et l'administration concernée", "الوقائع والإدارة المعنية")], "https://www.chikaya.ma/"),
      l("Choose the administration concerned.", "Choisissez l'administration concernée.", "اختر الإدارة المعنية."),
      l("Describe your complaint, remark or suggestion.", "Décrivez votre réclamation, observation ou suggestion.", "أدخل مضمون الشكاية أو الملاحظة أو الاقتراح."),
      l("Send it and keep the receipt to follow it.", "Envoyez-la et gardez l'accusé de réception pour la suivre.", "أرسل الطلب واحتفظ بإشعار التوصل لتتبعه."),
    ),
    external("access-to-information", l("Access to public information", "Accès à l'information publique", "الحصول على المعلومات العمومية"), l("Ask an administration for a document it holds, under law 31-13.", "Demandez à une administration un document qu'elle détient, selon la loi 31-13.", "اطلب من إدارة وثيقة توجد بحوزتها وفق القانون 31.13."), [l("A precise description of the information", "Une description précise de l'information", "وصف دقيق للمعلومة")], "https://www.chafafiya.ma/"),
    external("official-procedures", l("All official procedures (Idarati)", "Toutes les démarches officielles (Idarati)", "كل المساطر الرسمية (إدارتي)"), l("The national portal that lists administrative procedures and online services.", "Le portail national qui recense les procédures administratives et les services en ligne.", "البوابة الوطنية التي تجمع المساطر الإدارية والخدمات الرقمية."), [nothing], "https://www.idarati.ma/"),
    external("civil-pension-estimate", l("Civil pension estimate", "Simulation de la pension civile", "محاكاة المعاش المدني"), l("Estimate a civil servant's pension with the State simulator.", "Estimez la pension d'un fonctionnaire avec le simulateur de l'État.", "قدّر معاش الموظف بواسطة محاكي الدولة."), [l("Career dates, grade and salary", "Les dates de carrière, le grade et le salaire", "تواريخ المسار المهني والدرجة والأجرة")], "https://simulation.mmsp.gov.ma/pension/pages/home.mmsp?localeCode=fr"),
  ],
  youth: [
    steps(
      external("youth-pass", l("Youth Pass (Pass Jeunes)", "Pass Jeunes", "جواز الشباب"), l("A free app with free museums and reductions on transport, sport and more.", "Une application gratuite : musées gratuits et réductions sur les transports, le sport et plus.", "تطبيق مجاني: دخول مجاني للمتاحف وتخفيضات في النقل والرياضة وغيرها."), [DOC.id], "https://passjeunes.ma/fr"),
      l("Download the Pass Jeunes app.", "Téléchargez l'application Pass Jeunes.", "حمّل تطبيق جواز الشباب."),
      l("Ask for your pass in the app.", "Demandez votre Pass dans l'application.", "اطلب جوازك من التطبيق."),
      l("Show the pass, or its promotion code, to use an offer.", "Présentez le Pass, ou son code promotionnel, pour profiter d'une offre.", "قدّم الجواز أو رمزه الترويجي للاستفادة من عرض."),
    ),
    external("study-abroad-scholarship", l("Scholarships to study abroad", "Bourses d'études à l'étranger", "منح الدراسة بالخارج"), l("Offers published by the Ministry of Higher Education.", "Les offres publiées par le ministère de l'Enseignement supérieur.", "العروض التي تنشرها وزارة التعليم العالي."), [DOC.id, DOC.diploma], "https://mabourse.enssup.gov.ma/"),
  ],
  "professional-development": [
    external("taehil-training", l("Training for a job (Taehil)", "Formation pour l'emploi (Taehil)", "التكوين من أجل التشغيل (تأهيل)"), l("Contract-based, qualifying or retraining courses that match the needs of employers.", "Formations contractualisées, qualifiantes ou de reconversion, selon les besoins des employeurs.", "تكوينات تعاقدية أو تأهيلية أو لتغيير المهنة وفق حاجيات المشغلين."), [DOC.id, DOC.cv, DOC.diploma], "https://anapec.ma/"),
    external("kafaat-programme", l("Programme for graduates and managers (Kafaat)", "Programme pour profils cadres (Kafaat)", "برنامج الأطر (كفاءات)"), l("ANAPEC brings highly qualified candidates and demanding employers together.", "L'ANAPEC rapproche les candidats hautement qualifiés et les employeurs exigeants.", "تقرب أنابيك المرشحين ذوي الكفاءات العالية من المشغلين."), [DOC.cv, DOC.diploma], "https://anapec.ma/"),
    external("apprenticeship-training", l("Apprenticeship", "Formation par apprentissage", "التكوين بالتدرج المهني"), l("Learn a trade partly in a company with the Tadaroj programme.", "Apprenez un métier en partie en entreprise avec le programme Tadaroj.", "تعلم مهنة جزء منها داخل المقاولة عبر برنامج تدرج."), [DOC.id], "https://anapec.ma/"),
  ],
};
