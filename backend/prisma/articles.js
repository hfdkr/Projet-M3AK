/**
 * Editorial content. A guide puts the services of one moment of life in the order people need them.
 * Facts come from the same official pages as catalogue/facts.js.
 */
import { l, lists } from "./catalogue/build.js";
import { CHECKED_ON } from "./catalogue/facts.js";

const MAROC_SOCIAL = { title: "Maroc.ma, politique sociale", url: "https://maroc.ma/ar/الدعم-الاجتماعي" };
const ANAPEC = { title: "ANAPEC", url: "https://anapec.ma/" };
const JUSTICE = { title: "Ministère de la Justice, casier judiciaire", url: "https://casierjudiciaire.justice.gov.ma/" };
const ROKHSATI = { title: "NARSA, 24/11/2026", url: "https://www.narsa.ma/fr/e-rokhsati-dematerialisation-des-procedures-du-renouvellement-et-du-duplicata-des-permis-de" };

const article = (kind) => (slug, title, summary, body, serviceSlugs, sources = []) => ({
  kind, slug, title, summary, serviceSlugs, sources,
  body: lists(...body),
  ...(sources.length > 0 ? { trust: "VERIFIED", verifiedAt: CHECKED_ON } : { trust: "GENERAL" }),
  isPublished: true,
});
const guide = article("GUIDE");
const opportunity = article("OPPORTUNITY");
const information = article("INFORMATION");

export const ARTICLES = [
  guide("a-new-baby", l("A baby is born", "Un bébé est né", "مولود جديد"), l("From the birth record to the first school enrolment.", "De l'acte de naissance à la première inscription à l'école.", "من رسم الولادة إلى أول تسجيل مدرسي."), [
    l("Start with the birth record: almost every later procedure asks for it.", "Commencez par l'acte de naissance : presque toutes les démarches suivantes le demandent.", "ابدأ برسم الولادة: تطلبه أغلب الإجراءات اللاحقة."),
    l("Have the child added to the family booklet.", "Faites inscrire l'enfant sur le livret de famille.", "سجل الطفل في الدفتر العائلي."),
    l("If you are in the social registry, update your household: its composition counts in the calculation.", "Si vous êtes au registre social, mettez votre ménage à jour : sa composition compte dans le calcul.", "إذا كنت مسجلا في السجل الاجتماعي حيّن معطيات أسرتك لأن تركيبتها تدخل في الحساب."),
    l("Later, prepare the school enrolment.", "Plus tard, préparez l'inscription scolaire.", "لاحقا حضّر التسجيل المدرسي."),
  ], ["birth-certificate", "family-booklet", "social-registry", "social-aid", "health-cover", "school-enrolment"]),
  guide("after-the-baccalaureate", l("After the baccalaureate", "Après le baccalauréat", "بعد البكالوريا"), l("Choose a course, ask for a grant and use your Youth Pass.", "Choisir une filière, demander une bourse et utiliser le Pass Jeunes.", "اختر مسلكا واطلب المنحة واستعمل جواز الشباب."), [
    l("Look at your grades and orientation options in the student portal.", "Consultez vos notes et vos choix d'orientation dans le portail de l'élève.", "اطلع على نقطك وخيارات التوجيه في بوابة التلميذ."),
    l("Pre-register for the courses you want.", "Préinscrivez-vous aux filières souhaitées.", "سجل قبليا في المسالك التي ترغب فيها."),
    l("Ask for the student grant at the same time: do not wait for the final enrolment.", "Demandez la bourse en parallèle, sans attendre l'inscription définitive.", "اطلب المنحة بالموازاة دون انتظار التسجيل النهائي."),
    l("Compare with vocational training and scholarships abroad.", "Comparez avec la formation professionnelle et les bourses à l'étranger.", "قارن مع التكوين المهني ومنح الدراسة بالخارج."),
  ], ["massar-student-portal", "university-pre-registration", "student-scholarship", "vocational-training", "study-abroad-scholarship", "youth-pass"]),
  guide("buying-a-home", l("Buying a home", "Acheter un logement", "شراء سكن"), l("Check the title, look at the State aid, then protect your property.", "Vérifier le titre, étudier l'aide de l'État, puis protéger votre bien.", "تحقق من الرسم وادرس دعم الدولة ثم احم ملكك."), [
    l("Before you sign, order the ownership certificate: it says who owns the property.", "Avant de signer, commandez le certificat de propriété : il indique le propriétaire du bien.", "قبل التوقيع اطلب شهادة الملكية: تبين من يملك العقار."),
    l("Check that the certificate is genuine on the ANCFCC website.", "Vérifiez l'authenticité du certificat sur le site de l'ANCFCC.", "تحقق من صحة الشهادة في موقع الوكالة الوطنية للمحافظة العقارية."),
    l("Look at the direct housing aid: it concerns main homes up to 700,000 dirhams.", "Étudiez l'aide directe au logement : elle concerne les résidences principales jusqu'à 700 000 dirhams.", "اطلع على الدعم المباشر للسكن: يخص السكن الرئيسي الذي لا يتجاوز ثمنه 700 ألف درهم."),
    l("Once you own it, turn on the alerts for your land title.", "Une fois propriétaire, activez les alertes sur votre titre foncier.", "بعد الشراء فعّل تنبيهات رسمك العقاري."),
  ], ["ownership-certificate", "cadastral-plan", "housing-aid", "mohafadati", "building-permit", "local-taxes"], [MAROC_SOCIAL, { title: "ANCFCC", url: "https://www.ancfcc.gov.ma/" }]),
  guide("looking-for-work", l("Looking for work", "Chercher un emploi", "البحث عن عمل"), l("Private companies, the State and first experiences: where to look.", "Entreprises, fonction publique et premières expériences : où chercher.", "المقاولات والوظيفة العمومية والتجارب الأولى: أين تبحث."), [
    l("Register as a job seeker with ANAPEC and look at the offers.", "Inscrivez-vous comme chercheur d'emploi à l'ANAPEC et consultez les offres.", "سجل نفسك كباحث عن شغل لدى أنابيك واطلع على العروض."),
    l("For the public service, follow the competitions on emploi-public.ma and create an alert.", "Pour la fonction publique, suivez les concours sur emploi-public.ma et créez une alerte.", "للوظيفة العمومية تتبع المباريات في emploi-public.ma وأنشئ تنبيها."),
    l("Without experience, look at the training and integration contract: 12 months at most, with an allowance.", "Sans expérience, étudiez le contrat de stage de formation-insertion : 12 mois au maximum, avec une indemnité.", "إذا كنت بلا تجربة فاطلع على عقد التدريب من أجل الإدماج: 12 شهرا كحد أقصى مع تعويض."),
    l("An employer may ask for a criminal record extract: you can get it by email.", "Un employeur peut demander un extrait du casier judiciaire : vous pouvez l'obtenir par e-mail.", "قد يطلب المشغل السجل العدلي: يمكنك الحصول عليه عبر البريد الإلكتروني."),
  ], ["job-search-support", "public-exam-application", "training-integration-contract", "taehil-training", "criminal-record", "social-security"], [ANAPEC, { title: "Emploi-public.ma", url: "https://www.emploi-public.ma/fr/" }, JUSTICE]),
  guide("starting-a-business", l("Starting a business", "Créer son activité", "إطلاق نشاط مهني"), l("From the name to the financing.", "Du nom au financement.", "من الاسم إلى التمويل."), [
    l("Decide between the self-employed status and a company.", "Choisissez entre le statut d'auto-entrepreneur et une société.", "اختر بين نظام المقاول الذاتي والشركة."),
    l("For a company, reserve the name and create it on DirectEntreprise.", "Pour une société, réservez le nom et créez-la sur DirectEntreprise.", "بالنسبة للشركة احجز الاسم وأنشئها عبر DirectEntreprise."),
    l("Protect your brand with OMPIC.", "Protégez votre marque à l'OMPIC.", "احم علامتك لدى المكتب المغربي للملكية الصناعية والتجارية."),
    l("Look at loan guarantees and at your regional investment centre.", "Étudiez les garanties de crédit et votre centre régional d'investissement.", "اطلع على ضمانات القروض وعلى المركز الجهوي للاستثمار في جهتك."),
  ], ["auto-entrepreneur", "company-creation", "commercial-name-trademark", "business-financing", "investment-centre", "income-tax"], [{ title: "DirectEntreprise", url: "https://www.directentreprise.ma/" }]),
  guide("asking-for-social-support", l("Asking for social support", "Demander une aide sociale", "طلب الدعم الاجتماعي"), l("Four steps open most programmes, always in the same order.", "Quatre étapes ouvrent la plupart des programmes, toujours dans le même ordre.", "أربع مراحل تفتح أغلب البرامج بالترتيب نفسه دائما."), [
    l("Register each member of the household in the National Population Register, on rnp.ma.", "Inscrivez chaque membre du ménage au Registre national de la population, sur rnp.ma.", "سجل كل فرد من الأسرة في السجل الوطني للسكان عبر rnp.ma."),
    l("Register the household in the Unified Social Registry, on rsu.ma. It calculates your social index.", "Inscrivez le ménage au Registre social unifié, sur rsu.ma. Il calcule votre indice social.", "سجل الأسرة في السجل الاجتماعي الموحد عبر rsu.ma. يحتسب السجل مؤشرك الاجتماعي."),
    l("Your index is compared with the threshold of the programme you ask for.", "Votre indice est comparé au seuil du programme demandé.", "يقارن مؤشرك بعتبة البرنامج المطلوب."),
    l("If you qualify, the aid is paid or the health cover is activated.", "Si vous y avez droit, l'aide est versée ou la couverture santé activée.", "إذا كنت مستحقا يصرف الدعم أو تفعّل التغطية الصحية."),
  ], ["social-registry", "social-aid", "health-cover", "widow-support", "disability-support"], [MAROC_SOCIAL]),
  guide("lost-papers", l("Lost or stolen papers", "Papiers perdus ou volés", "وثائق ضائعة أو مسروقة"), l("Which document to replace first, and where.", "Quel document refaire en premier, et où.", "أي وثيقة تعوض أولا وأين."), [
    l("Report a theft to the police (19) or to the gendarmerie (177).", "Déclarez un vol à la police (19) ou à la gendarmerie (177).", "بلّغ عن السرقة لدى الشرطة (19) أو الدرك الملكي (177)."),
    l("Replace the national identity card first: the other procedures ask for it.", "Refaites d'abord la carte nationale : les autres démarches la demandent.", "عوض البطاقة الوطنية أولا لأن الإجراءات الأخرى تطلبها."),
    l("The driving licence can be replaced online on E-Rokhsati, with a single trip to collect it.", "Le duplicata du permis se demande en ligne sur E-Rokhsati, avec un seul déplacement pour le retirer.", "يطلب نظير رخصة السياقة عبر E-Rokhsati مع تنقل واحد لسحبها."),
    l("For the vehicle registration certificate, ask NARSA for a duplicate.", "Pour la carte grise, demandez un duplicata à la NARSA.", "بالنسبة للبطاقة الرمادية اطلب نظيرا من الوكالة الوطنية للسلامة الطرقية."),
  ], ["national-id-card", "driving-licence", "vehicle-registration", "passport", "family-booklet"], [ROKHSATI, { title: "NARSA Services, carte grise", url: "https://khadamatnarsa.ma/fr/services/carte-grise" }]),

  opportunity("youth-pass-offers", l("Between 16 and 30? Museums are free", "Entre 16 et 30 ans ? Les musées sont gratuits", "بين 16 و30 سنة؟ المتاحف مجانية"), l("The free Youth Pass also reduces the price of transport and sport.", "Le Pass Jeunes, gratuit, réduit aussi le prix des transports et du sport.", "جواز الشباب المجاني يخفض أيضا ثمن النقل والرياضة."), [
    l("The app is for young Moroccans and for young foreigners living in Morocco.", "L'application s'adresse aux jeunes Marocains et aux jeunes étrangers résidant au Maroc.", "التطبيق موجه للشباب المغاربة والأجانب المقيمين في المغرب."),
    l("It gives free entry to museums and historic monuments, and reductions on travel, sport and accommodation.", "Elle donne accès gratuitement aux musées et monuments historiques, avec des réductions sur les transports, le sport et l'hébergement.", "يتيح الدخول المجاني إلى المتاحف والمعالم التاريخية وتخفيضات في التنقل والرياضة والإقامة."),
  ], ["youth-pass"], [{ title: "Pass Jeunes", url: "https://passjeunes.ma/fr" }]),
  opportunity("public-service-competitions", l("Public service competitions, every day", "Les concours publics, chaque jour", "مباريات الوظيفة العمومية كل يوم"), l("The national portal lists them all, with posts and closing dates.", "Le portail national les recense tous, avec les postes et les dates limites.", "تجمعها البوابة الوطنية كلها مع عدد المناصب وآخر الآجال."), [
    l("Each notice gives the administration, the number of posts and the closing date.", "Chaque annonce indique l'administration, le nombre de postes et la date limite.", "يبين كل إعلان الإدارة وعدد المناصب وآخر أجل."),
    l("An alert tells you when an administration you follow is hiring.", "Une alerte vous prévient quand une administration que vous suivez recrute.", "ينبهك إشعار عندما توظف إدارة تتابعها."),
  ], ["public-exam-application"], [{ title: "Emploi-public.ma", url: "https://www.emploi-public.ma/fr/" }]),
  opportunity("first-experience-contract", l("A first experience, paid", "Une première expérience indemnisée", "تجربة أولى بتعويض"), l("The new training and integration contract is open with or without a diploma.", "Le nouveau contrat de stage de formation-insertion est ouvert avec ou sans diplôme.", "عقد التدريب الجديد من أجل الإدماج مفتوح بشهادة أو بدونها."), [
    l("It lasts 12 months at most. The employer pays an allowance capped at 6,000 dirhams a month.", "Il dure 12 mois au maximum. L'employeur verse une indemnité plafonnée à 6 000 dirhams par mois.", "مدته 12 شهرا كحد أقصى. يؤدي المشغل تعويضا سقفه 6000 درهم شهريا."),
    l("The State pays the compulsory health cover.", "L'État prend en charge l'assurance maladie obligatoire.", "تتحمل الدولة التأمين الإجباري عن المرض."),
  ], ["training-integration-contract", "job-search-support"], [ANAPEC]),
  opportunity("scholarships-abroad", l("Studying abroad with a scholarship", "Étudier à l'étranger avec une bourse", "الدراسة بالخارج بمنحة"), l("The Ministry of Higher Education publishes the offers of partner countries.", "Le ministère de l'Enseignement supérieur publie les offres des pays partenaires.", "تنشر وزارة التعليم العالي عروض البلدان الشريكة."), [
    l("Open mabourse.enssup.gov.ma to see the current offers. Conditions and dates change with each country.", "Ouvrez mabourse.enssup.gov.ma pour voir les offres en cours. Les conditions et les dates changent selon le pays.", "افتح mabourse.enssup.gov.ma للاطلاع على العروض الحالية. تختلف الشروط والتواريخ حسب البلد."),
  ], ["study-abroad-scholarship", "diploma-equivalence"]),

  information("driving-licence-online", l("The driving licence goes online", "Le permis de conduire passe en ligne", "رخصة السياقة تنتقل إلى الإنترنت"), l("Since 24 November 2026, E-Rokhsati handles renewals and replacements.", "Depuis le 24 novembre 2026, E-Rokhsati gère les renouvellements et les duplicatas.", "منذ 24 نونبر 2026 تتكلف E-Rokhsati بالتجديد والنظائر."), [
    l("The platform is open day and night. Your identity is checked with the DGSN app Mon e-ID.", "La plateforme est ouverte jour et nuit. Votre identité est vérifiée avec l'application Mon e-ID de la DGSN.", "المنصة مفتوحة ليل نهار. يتم التحقق من هويتك بتطبيق Mon e-ID التابع للأمن الوطني."),
    l("You travel once, to collect the licence at the agency of your choice.", "Un seul déplacement suffit, pour retirer le permis à l'agence de votre choix.", "تنتقل مرة واحدة لسحب الرخصة من الوكالة التي تختارها."),
  ], ["driving-licence"], [ROKHSATI]),
  information("criminal-record-by-email", l("Your criminal record extract, by email", "Le casier judiciaire, par e-mail", "السجل العدلي عبر البريد الإلكتروني"), l("Free, without going to court, if your phone has NFC.", "Gratuit et sans passer au tribunal, si votre téléphone a le NFC.", "مجاني ودون التنقل إلى المحكمة إذا كان هاتفك مجهزا بتقنية NFC."), [
    l("The Ministry of Justice now offers three ways to receive it: email, registered post or court.", "Le ministère de la Justice propose trois modes de réception : e-mail, courrier recommandé ou tribunal.", "تقترح وزارة العدل ثلاث طرق للتسلم: البريد الإلكتروني أو البريد المضمون أو المحكمة."),
    l("By registered post, it costs 25 dirhams in Morocco and 40 dirhams abroad.", "Par courrier recommandé, il coûte 25 dirhams au Maroc et 40 dirhams à l'étranger.", "بالبريد المضمون يكلف 25 درهما داخل المغرب و40 درهما خارجه."),
  ], ["criminal-record"], [JUSTICE]),
  information("complain-and-get-an-answer", l("A problem with a service? Call 3737", "Un problème avec un service ? Appelez le 3737", "مشكل مع خدمة عمومية؟ اتصل بـ 3737"), l("The administration must give you a receipt for every complaint.", "L'administration doit vous remettre un accusé de réception pour chaque réclamation.", "الإدارة ملزمة بتسليمك إشعارا بالتوصل عن كل شكاية."), [
    l("You can complain on chikaya.ma or by phone. From abroad, call +212 5 37 67 99 06.", "Vous pouvez réclamer sur chikaya.ma ou par téléphone. Depuis l'étranger, appelez le +212 5 37 67 99 06.", "يمكنك تقديم الشكاية عبر chikaya.ma أو بالهاتف. من الخارج اتصل بالرقم ‎+212 5 37 67 99 06."),
    l("Remarks and suggestions are welcome too.", "Les observations et les suggestions sont aussi acceptées.", "يمكنك أيضا تقديم الملاحظات والاقتراحات."),
  ], ["public-complaint"], [{ title: "Portail national des réclamations", url: "https://www.chikaya.ma/" }]),
];
