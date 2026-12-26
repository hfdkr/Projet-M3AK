/** Built-in answers, used when no provider key is configured. */
const ANSWERS = [
  {
    words: /emergency|urgence|police|ambulance|pompier|طوارئ|شرطة|إسعاف/i,
    en: "In an emergency, call Police 19, Ambulance and firefighters 15, or Gendarmerie 177. The Emergency page lists first steps.",
    fr: "En cas d'urgence, appelez la Police au 19, l'Ambulance et les pompiers au 15 ou la Gendarmerie au 177. La page Urgences donne les premiers gestes.",
    ar: "في حالة الطوارئ، اتصل بالشرطة 19 أو الإسعاف والمطافئ 15 أو الدرك 177. تعرض صفحة الطوارئ الخطوات الأولى.",
  },
  {
    words: /track|status|follow|suivre|suivi|statut|تتبع|متابعة|حالة/i,
    en: "I cannot see your requests. Open My requests to read the status and history of each one.",
    fr: "Je ne peux pas voir vos demandes. Ouvrez Mes demandes pour lire le statut et l'historique de chacune.",
    ar: "لا يمكنني رؤية طلباتك. افتح صفحة طلباتي للاطلاع على حالة كل طلب وسجله.",
  },
  {
    isGeneric: true,
    words: /request|submit|apply|demande|déposer|طلب|تقديم/i,
    en: "Open Services, choose the service you need and press Start a request. You can then follow it in My requests.",
    fr: "Ouvrez Services, choisissez le service voulu et appuyez sur Commencer une demande. Vous la suivrez ensuite dans Mes demandes.",
    ar: "افتح صفحة الخدمات، اختر الخدمة التي تحتاجها ثم اضغط على بدء الطلب. يمكنك بعد ذلك تتبعه في صفحة طلباتي.",
  },
  {
    words: /transport|train|tram|bus|trip|trajet|نقل|قطار|حافلة/i,
    en: "Open the Trip planner to prepare your journey.",
    fr: "Ouvrez le Planificateur de trajet pour préparer votre déplacement.",
    ar: "افتح مخطط الرحلات لتحضير تنقلك.",
  },
  {
    words: /profile?|account|password|compte|mot de passe|حساب|ملفي|كلمة/i,
    en: "I cannot see your account. Open Profile to change your details or your password.",
    fr: "Je ne peux pas voir votre compte. Ouvrez Profil pour modifier vos informations ou votre mot de passe.",
    ar: "لا يمكنني رؤية حسابك. افتح الملف الشخصي لتغيير معلوماتك أو كلمة المرور.",
  },
];
const FALLBACK = {
  en: "I can help you find a service, submit a request, follow it, plan a trip or reach the emergency numbers.",
  fr: "Je peux vous aider à trouver un service, déposer une demande, la suivre, planifier un trajet ou joindre les urgences.",
  ar: "يمكنني مساعدتك في إيجاد خدمة أو تقديم طلب أو تتبعه أو تخطيط رحلة أو الوصول إلى أرقام الطوارئ.",
};

const FOUND = {
  en: "These services match your question. Open one to see the documents and the steps.",
  fr: "Ces services correspondent à votre question. Ouvrez-en un pour voir les documents et les étapes.",
  ar: "هذه الخدمات تطابق سؤالك. افتح إحداها للاطلاع على الوثائق والمراحل.",
};

export function offlineAnswer(question, lang, services = []) {
  const answer = ANSWERS.find(({ words }) => words.test(question));
  // A matching service says more than "open Services", but not more than the emergency numbers.
  if (services.length > 0 && (!answer || answer.isGeneric)) return FOUND[lang];
  return (answer ?? FALLBACK)[lang];
}
