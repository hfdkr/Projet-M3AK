/** The long texts of the information pages. Loaded only when one of them is opened. */
import type { Lang } from "@/types/api";

type Section = { title: string; text: string[] };
export type PageName = "about" | "howItWorks" | "privacy" | "terms" | "data";
type Page = { title: string; lead: string; sections: Section[] };

export const CONTENT: Record<Lang, Record<PageName, Page>> = {
  en: {
    about: {
      title: "About M3ak", lead: "معاك means “with you” in Darija. M3ak gathers scattered procedures in one place and explains each of them in the same clear way.",
      sections: [
        { title: "Who makes it", text: ["M3ak is a student project. It is not a government service, and it is not connected to any administration.", "Requests you send here stay in M3ak. They let you try how a single follow-up could work; they do not reach an administration."] },
        { title: "Why a mosaic", text: ["In a zellige workshop, hundreds of small pieces only make sense once they are laid together. Public services are like that too. Each topic on this site has its own tile, and together they form one panel."] },
        { title: "How the content is checked", text: ["Every service carries a label. “Checked” means we read the facts on the official website, on the date shown. “General explanation” means the text helps you understand, but the official website has the details. “Awaiting verification” means we could not open the official website yet.", "We never write a fee, a condition or a phone number without a source."] },
        { title: "Your help", text: ["If something is wrong or out of date, tell us from the contact page. Choose “An error in the content”."] },
      ],
    },
    howItWorks: {
      title: "How it works", lead: "Four steps, from a question to a finished request.",
      sections: [
        { title: "Find", text: ["Search in Arabic, French or English, choose a topic, or start from a moment of life such as a birth or a new home."] },
        { title: "Prepare", text: ["The page of a service tells you who it is for, what to prepare, how to proceed and where to go. The label shows how far we checked it."] },
        { title: "Send", text: ["Some procedures only exist on an official website: we give you the right link. For the others, a short form opens a request here. We never ask for your national ID number."] },
        { title: "Follow", text: ["Each change of your request is dated and explained. A notification tells you when something moves or when a document is missing."] },
      ],
    },
    privacy: {
      title: "Privacy", lead: "What we keep, why, and what we choose not to know.",
      sections: [
        { title: "Without an account", text: ["You can read everything without an account. We count how often each service is opened, per day, without recording who opened it.", "We keep technical security records, such as a network address that sent too many requests, to protect the site."] },
        { title: "With an account", text: ["We keep your name, your email, your phone number and city if you give them, your requests and your saved services. Your password is stored in a form nobody can read.", "We do not ask for your national ID number, your address or your medical information. Please do not write them in a request."] },
        { title: "On your device", text: ["Your language and theme are remembered in your browser. The public catalogue is kept so it works offline. The services you viewed are remembered only until you close the tab.", "One cookie keeps you signed in. There is no advertising and no tracking cookie."] },
        { title: "Other websites", text: ["The “Nearby” page asks OpenStreetMap for the map and for places around the city or the position you choose. Your position is rounded to about 100 metres and is never sent to M3ak.", "The trip planner sends the two places you type to Google Maps, only when you press the button.", "If an administrator has turned on the AI assistant, your questions are sent to the provider of the model to write the answer. We do not keep the conversation."] },
        { title: "Your choices", text: ["You can change your details in your profile. To receive a copy of your data or to have your account deleted, write to us from the contact page and choose “My personal data”."] },
      ],
    },
    terms: {
      title: "Terms of use", lead: "Short, because the idea is simple.",
      sections: [
        { title: "Information only", text: ["The pages of M3ak help you prepare. Only the administration in charge can confirm a condition, a fee or a deadline."] },
        { title: "Not an official service", text: ["M3ak is a student prototype. A request sent here is not an official application and gives no right to a document or an aid."] },
        { title: "Fair use", text: ["Do not use another person's identity, do not send real ID numbers and do not try to overload the site. An account used in this way can be suspended."] },
        { title: "In an emergency", text: ["Do not use M3ak to ask for urgent help. Call 19 (police), 15 (ambulance and firefighters) or 177 (gendarmerie)."] },
      ],
    },
    data: {
      title: "Data and sources", lead: "Where the information on this site comes from, and under which licence.",
      sections: [
        { title: "Services and guides", text: ["Written by M3ak from the official websites named on each page. The date of the last check is shown next to the label."] },
        { title: "Figures about Morocco", text: ["World Bank, World Development Indicators, licence Creative Commons Attribution 4.0. The rural share is calculated from the urban share. M3ak keeps a copy of the figures and updates it by hand."] },
        { title: "Places and map", text: ["© OpenStreetMap contributors, Open Database License (ODbL). Volunteers maintain this map: a place can be missing or have changed. Call before you travel."] },
        { title: "Typefaces", text: ["Reem Kufi and Readex Pro, both under the SIL Open Font License 1.1. They were drawn for Arabic and Latin together."] },
        { title: "Images", text: ["Every tile, icon and animation was drawn for M3ak. The site uses no stock photo and no logo of an administration."] },
      ],
    },
  },
  fr: {
    about: {
      title: "À propos de M3ak", lead: "معاك veut dire « avec toi » en darija. M3ak réunit des démarches dispersées en un seul endroit et les explique toutes avec la même clarté.",
      sections: [
        { title: "Qui le réalise", text: ["M3ak est un projet étudiant. Ce n'est pas un service de l'État et il n'est relié à aucune administration.", "Les demandes envoyées ici restent dans M3ak. Elles permettent d'essayer un suivi unique ; elles ne parviennent à aucune administration."] },
        { title: "Pourquoi une mosaïque", text: ["Dans un atelier de zellige, des centaines de petites pièces ne prennent sens qu'une fois posées ensemble. Les services publics aussi. Chaque thème de ce site a son propre carreau, et tous forment un seul panneau."] },
        { title: "Comment le contenu est vérifié", text: ["Chaque service porte une mention. « Vérifié » : nous avons lu les faits sur le site officiel, à la date indiquée. « Explication générale » : le texte aide à comprendre, mais les détails sont sur le site officiel. « En attente de vérification » : nous n'avons pas encore pu ouvrir le site officiel.", "Nous n'écrivons jamais un tarif, une condition ou un numéro de téléphone sans source."] },
        { title: "Votre aide", text: ["Si une information est fausse ou dépassée, dites-le-nous depuis la page de contact. Choisissez « Une erreur dans le contenu »."] },
      ],
    },
    howItWorks: {
      title: "Comment ça marche", lead: "Quatre étapes, de la question à la demande terminée.",
      sections: [
        { title: "Trouver", text: ["Cherchez en arabe, en français ou en anglais, choisissez un thème, ou partez d'un moment de la vie : une naissance, un nouveau logement."] },
        { title: "Préparer", text: ["La page d'un service indique à qui il s'adresse, quoi préparer, comment procéder et où aller. La mention précise jusqu'où nous l'avons vérifié."] },
        { title: "Envoyer", text: ["Certaines démarches n'existent que sur un site officiel : nous donnons le bon lien. Pour les autres, un court formulaire ouvre une demande ici. Nous ne demandons jamais votre numéro de CNIE."] },
        { title: "Suivre", text: ["Chaque changement de votre demande est daté et expliqué. Une notification vous prévient quand elle avance ou quand une pièce manque."] },
      ],
    },
    privacy: {
      title: "Confidentialité", lead: "Ce que nous gardons, pourquoi, et ce que nous choisissons de ne pas savoir.",
      sections: [
        { title: "Sans compte", text: ["Vous pouvez tout lire sans compte. Nous comptons combien de fois chaque service est ouvert, par jour, sans noter par qui.", "Nous gardons des traces techniques de sécurité, comme une adresse réseau qui a envoyé trop de requêtes, pour protéger le site."] },
        { title: "Avec un compte", text: ["Nous gardons votre nom, votre e-mail, votre téléphone et votre ville si vous les donnez, vos demandes et vos services enregistrés. Votre mot de passe est stocké sous une forme que personne ne peut lire.", "Nous ne demandons ni votre numéro de CNIE, ni votre adresse, ni vos informations médicales. Ne les écrivez pas dans une demande."] },
        { title: "Sur votre appareil", text: ["Votre langue et votre thème sont retenus dans le navigateur. Le catalogue public y est gardé pour fonctionner hors ligne. Les services consultés ne sont retenus que jusqu'à la fermeture de l'onglet.", "Un seul cookie vous garde connecté. Il n'y a ni publicité, ni cookie de suivi."] },
        { title: "Autres sites", text: ["La page « À proximité » demande à OpenStreetMap la carte et les lieux autour de la ville ou de la position choisie. Votre position est arrondie à environ 100 mètres et n'est jamais envoyée à M3ak.", "Le planificateur de trajet envoie les deux lieux saisis à Google Maps, seulement quand vous appuyez sur le bouton.", "Si un administrateur a activé l'assistant IA, vos questions sont envoyées au fournisseur du modèle pour rédiger la réponse. Nous ne gardons pas la conversation."] },
        { title: "Vos choix", text: ["Vous pouvez modifier vos informations dans votre profil. Pour recevoir une copie de vos données ou faire supprimer votre compte, écrivez-nous depuis la page de contact en choisissant « Mes données personnelles »."] },
      ],
    },
    terms: {
      title: "Conditions d'utilisation", lead: "Courtes, parce que l'idée est simple.",
      sections: [
        { title: "Pour information", text: ["Les pages de M3ak vous aident à préparer. Seule l'administration compétente peut confirmer une condition, un tarif ou un délai."] },
        { title: "Pas un service officiel", text: ["M3ak est un prototype étudiant. Une demande envoyée ici n'est pas une démarche officielle et n'ouvre droit à aucun document ni à aucune aide."] },
        { title: "Bon usage", text: ["N'utilisez pas l'identité d'une autre personne, n'envoyez pas de vrai numéro de CNIE et n'essayez pas de surcharger le site. Un compte utilisé ainsi peut être suspendu."] },
        { title: "En cas d'urgence", text: ["N'utilisez pas M3ak pour demander une aide urgente. Appelez le 19 (police), le 15 (ambulance et pompiers) ou le 177 (gendarmerie)."] },
      ],
    },
    data: {
      title: "Données et sources", lead: "D'où viennent les informations de ce site, et sous quelle licence.",
      sections: [
        { title: "Services et guides", text: ["Rédigés par M3ak à partir des sites officiels cités sur chaque page. La date du dernier contrôle figure à côté de la mention."] },
        { title: "Chiffres sur le Maroc", text: ["Banque mondiale, World Development Indicators, licence Creative Commons Attribution 4.0. La part rurale est calculée à partir de la part urbaine. M3ak garde une copie des chiffres et la met à jour à la main."] },
        { title: "Lieux et carte", text: ["© Contributeurs d'OpenStreetMap, Open Database License (ODbL). Cette carte est tenue par des bénévoles : un lieu peut manquer ou avoir changé. Appelez avant de vous déplacer."] },
        { title: "Polices de caractères", text: ["Reem Kufi et Readex Pro, toutes deux sous SIL Open Font License 1.1. Elles ont été dessinées pour l'arabe et le latin ensemble."] },
        { title: "Images", text: ["Chaque carreau, icône et animation a été dessiné pour M3ak. Le site n'utilise aucune photo de banque d'images ni aucun logo d'administration."] },
      ],
    },
  },
  ar: {
    about: {
      title: "عن معاك", lead: "«معاك» بالدارجة تعني أننا بجانبك. يجمع الموقع إجراءات متفرقة في مكان واحد ويشرحها كلها بالوضوح نفسه.",
      sections: [
        { title: "من ينجزه", text: ["معاك مشروع طلابي. ليس خدمة حكومية ولا يرتبط بأي إدارة.", "تبقى الطلبات المرسلة هنا داخل معاك. هي وسيلة لتجربة تتبع موحد ولا تصل إلى أي إدارة."] },
        { title: "لماذا الزليج", text: ["في ورشة الزليج لا تكتسب مئات القطع الصغيرة معناها إلا حين توضع معا. وكذلك الخدمات العمومية. لكل موضوع في هذا الموقع قطعته، وتشكل القطع كلها لوحة واحدة."] },
        { title: "كيف نتحقق من المحتوى", text: ["تحمل كل خدمة علامة. «تم التحقق» تعني أننا قرأنا المعطيات في الموقع الرسمي في التاريخ المبين. «شرح عام» تعني أن النص يساعد على الفهم والتفاصيل في الموقع الرسمي. «في انتظار التحقق» تعني أننا لم نتمكن بعد من فتح الموقع الرسمي.", "لا نكتب أبدا رسما أو شرطا أو رقم هاتف دون مصدر."] },
        { title: "مساعدتك", text: ["إذا وجدت معلومة خاطئة أو قديمة فأخبرنا من صفحة الاتصال واختر «خطأ في المحتوى»."] },
      ],
    },
    howItWorks: {
      title: "كيف يعمل الموقع", lead: "أربع مراحل من السؤال إلى الطلب المكتمل.",
      sections: [
        { title: "ابحث", text: ["ابحث بالعربية أو الفرنسية أو الإنجليزية، أو اختر موضوعا، أو انطلق من حدث في حياتك مثل ولادة أو سكن جديد."] },
        { title: "حضّر", text: ["تبين صفحة الخدمة من المستفيد منها وماذا تحضر وكيف تتصرف وأين تذهب. وتوضح العلامة إلى أي حد تحققنا منها."] },
        { title: "أرسل", text: ["بعض الإجراءات لا توجد إلا في موقع رسمي فنعطيك الرابط الصحيح. وللبقية تفتح استمارة قصيرة طلبا هنا. لا نطلب أبدا رقم بطاقتك الوطنية."] },
        { title: "تتبع", text: ["كل تغيير في طلبك مؤرخ ومشروح. ينبهك إشعار عندما يتقدم الطلب أو تنقص وثيقة."] },
      ],
    },
    privacy: {
      title: "الخصوصية", lead: "ما نحتفظ به ولماذا، وما نختار ألا نعرفه.",
      sections: [
        { title: "بدون حساب", text: ["يمكنك قراءة كل شيء دون حساب. نحسب عدد مرات فتح كل خدمة في اليوم دون تسجيل من فتحها.", "نحتفظ بسجلات أمنية تقنية، مثل عنوان شبكة أرسل طلبات كثيرة، لحماية الموقع."] },
        { title: "مع حساب", text: ["نحتفظ باسمك وبريدك الإلكتروني، وبهاتفك ومدينتك إن قدمتهما، وبطلباتك والخدمات المحفوظة. تخزن كلمة المرور بشكل لا يمكن لأحد قراءته.", "لا نطلب رقم بطاقتك الوطنية ولا عنوانك ولا معلوماتك الطبية. نرجو ألا تكتبها في أي طلب."] },
        { title: "على جهازك", text: ["يتذكر المتصفح لغتك والمظهر المختار. ويحتفظ بالدليل العمومي ليعمل دون اتصال. أما الخدمات التي اطلعت عليها فتبقى إلى حين إغلاق علامة التبويب فقط.", "ملف ارتباط واحد يبقيك متصلا. لا توجد إعلانات ولا ملفات تتبع."] },
        { title: "مواقع أخرى", text: ["تطلب صفحة «بالقرب منك» من OpenStreetMap الخريطة والأماكن المحيطة بالمدينة أو الموقع الذي تختاره. يقرب موقعك إلى حوالي 100 متر ولا يرسل أبدا إلى معاك.", "يرسل مخطط الرحلات المكانين اللذين تكتبهما إلى خرائط Google عندما تضغط على الزر فقط.", "إذا فعّل المسؤول المساعد الذكي فإن أسئلتك ترسل إلى مزود النموذج لكتابة الجواب. لا نحتفظ بالمحادثة."] },
        { title: "اختياراتك", text: ["يمكنك تعديل معلوماتك في ملفك الشخصي. للحصول على نسخة من معطياتك أو حذف حسابك راسلنا من صفحة الاتصال واختر «معطياتي الشخصية»."] },
      ],
    },
    terms: {
      title: "شروط الاستخدام", lead: "قصيرة لأن الفكرة بسيطة.",
      sections: [
        { title: "للمعلومة فقط", text: ["تساعدك صفحات معاك على التحضير. الإدارة المختصة وحدها تؤكد الشروط والرسوم والآجال."] },
        { title: "ليس خدمة رسمية", text: ["معاك نموذج طلابي. الطلب المرسل هنا ليس إجراء رسميا ولا يعطي الحق في وثيقة أو دعم."] },
        { title: "حسن الاستخدام", text: ["لا تستعمل هوية شخص آخر ولا ترسل رقم بطاقة وطنية حقيقي ولا تحاول إثقال الموقع. يمكن توقيف الحساب الذي يستعمل بهذا الشكل."] },
        { title: "في حالة الطوارئ", text: ["لا تستعمل معاك لطلب مساعدة عاجلة. اتصل بالرقم 19 (الشرطة) أو 15 (الإسعاف والمطافئ) أو 177 (الدرك الملكي)."] },
      ],
    },
    data: {
      title: "المعطيات والمصادر", lead: "من أين تأتي معلومات هذا الموقع وبأي ترخيص.",
      sections: [
        { title: "الخدمات والأدلة", text: ["كتبها معاك انطلاقا من المواقع الرسمية المذكورة في كل صفحة. يظهر تاريخ آخر تحقق بجانب العلامة."] },
        { title: "أرقام عن المغرب", text: ["البنك الدولي، مؤشرات التنمية العالمية، ترخيص المشاع الإبداعي نسب المصنف 4.0. حسبت النسبة القروية انطلاقا من النسبة الحضرية. يحتفظ معاك بنسخة من الأرقام ويحينها يدويا."] },
        { title: "الأماكن والخريطة", text: ["© المساهمون في OpenStreetMap، رخصة قاعدة البيانات المفتوحة (ODbL). يعتني متطوعون بهذه الخريطة، وقد يغيب مكان أو يتغير. اتصل قبل أن تتنقل."] },
        { title: "الخطوط", text: ["ريم كوفي وReadex Pro، وكلاهما تحت رخصة الخطوط المفتوحة SIL 1.1. صمما للعربية واللاتينية معا."] },
        { title: "الصور", text: ["رسمت كل قطعة وأيقونة وحركة خصيصا لمعاك. لا يستعمل الموقع أي صورة جاهزة ولا أي شعار إدارة."] },
      ],
    },
  },
};
