/**
 * Services of M3ak 1.x that were missing from the first 2.0 catalogue, with the names and
 * descriptions 1.x gave them. Invented amounts, balances and people were not brought back.
 */
import { DOC, external, l, request } from "./build.js";

export const RESTORED = {
  "civil-registry": [
    request("civil-status-archive", l("Civil status archive", "Archives de l'état civil", "أرشيف الحالة المدنية"), l("Search old civil status records and registers.", "Consultez les archives historiques de l'état civil et les anciens registres.", "ابحث في السجلات القديمة للحالة المدنية."), [DOC.id, DOC.act]),
  ],
  housing: [
    external("mohafadati", l("Land title alerts (Mohafadati)", "Alertes sur votre titre foncier (Mohafadati)", "تنبيهات الرسم العقاري (محافظتي)"), l("Be told by SMS or email about any operation on your land title.", "Soyez averti par SMS ou e-mail de toute opération sur votre titre foncier.", "توصل بإشعار عبر رسالة نصية أو بريد إلكتروني بكل عملية على رسمك العقاري."), [DOC.id, l("Your land title number", "Le numéro de votre titre foncier", "رقم رسمك العقاري")], "https://www.ancfcc.gov.ma/"),
  ],
  education: [
    external("university-pre-registration", l("University pre-registration", "Préinscription universitaire", "التسجيل القبلي الجامعي"), l("Choose your courses after the baccalaureate and pre-register.", "Choisissez vos filières après le baccalauréat et préinscrivez-vous.", "اختر مسالكك بعد البكالوريا وسجل قبليا."), [l("Your Massar code and baccalaureate details", "Votre code Massar et les informations du baccalauréat", "رمز مسار ومعطيات البكالوريا")], "https://www.cursussup.gov.ma/"),
    external("massar-student-portal", l("Massar student portal", "Portail de l'élève Massar", "بوابة التلميذ مسار"), l("See grades and transcripts, and prepare your orientation.", "Consultez les notes et relevés, et préparez votre orientation.", "اطلع على النقط وكشوفها وحضّر توجيهك."), [DOC.school], "https://massarservice.men.gov.ma/"),
    request("baccalaureate-certificate", l("Baccalaureate certificate", "Attestation du baccalauréat", "شهادة البكالوريا"), l("Ask for the certificate or a copy of your baccalaureate.", "Demandez l'attestation ou un duplicata de votre baccalauréat.", "اطلب شهادة البكالوريا أو نسخة منها."), [DOC.id, l("The year, the academy and the stream of the exam", "L'année, l'académie et la filière de l'examen", "سنة الامتحان والأكاديمية والمسلك")], "https://www.men.gov.ma/"),
  ],
  health: [
    request("tele-consultation", l("Remote consultation", "Téléconsultation", "استشارة طبية عن بعد"), l("Ask for a medical consultation by phone or video.", "Demandez une consultation médicale par téléphone ou en vidéo.", "اطلب استشارة طبية عبر الهاتف أو الفيديو."), [DOC.id, DOC.medical], "https://www.sante.gov.ma/"),
  ],
  "bills-payments": [
    external("utility-bills", l("Water, electricity and phone bills", "Factures d'eau, d'électricité et de télécoms", "فواتير الماء والكهرباء والاتصالات"), l("Find where to see and pay the bills of your home.", "Trouvez où consulter et payer les factures de votre logement.", "اعرف أين تطلع على فواتير منزلك وتؤديها."), [l("The customer or contract number on the bill", "Le numéro de client ou de contrat inscrit sur la facture", "رقم الزبون أو العقد المكتوب في الفاتورة")], "https://www.onee.ma/fr"),
    external("government-fees", l("Government fees", "Frais administratifs", "الرسوم الإدارية"), l("Pay the fees of permits and official documents.", "Réglez les frais des permis et documents officiels.", "أدِّ رسوم الرخص والوثائق الرسمية."), [l("The reference of the payment order", "La référence de l'ordre de paiement", "مرجع أمر الأداء")], "https://www.tgr.gov.ma/"),
    external("traffic-fines", l("Traffic fines", "Amendes de circulation", "مخالفات السير"), l("Look up a traffic fine and find how to pay it.", "Recherchez une amende de circulation et la façon de la régler.", "ابحث عن مخالفة سير وعن طريقة أدائها."), [l("The notice of the fine", "L'avis d'infraction", "إشعار المخالفة"), DOC.vehicle], "https://www.narsa.ma/fr"),
    external("insurance", l("Insurance", "Assurance", "التأمين"), l("Vehicle insurance and other cover: know your rights before you renew.", "Assurance automobile et autres garanties : connaissez vos droits avant de renouveler.", "تأمين السيارة وغيره: اعرف حقوقك قبل التجديد."), [l("Your current policy", "Votre contrat actuel", "عقد التأمين الحالي")], "https://www.acaps.ma/fr"),
    external("subscriptions", l("Transport and service subscriptions", "Abonnements transports et services", "اشتراكات النقل والخدمات"), l("Train passes and other regular subscriptions.", "Cartes de train et autres abonnements réguliers.", "بطاقات القطار والاشتراكات المنتظمة الأخرى."), [DOC.id], "https://www.oncf.ma/fr"),
  ],
  "public-administration": [
    request("local-authority-registration", l("Registration with the local authority", "Inscription auprès de l'autorité locale", "التسجيل لدى السلطة المحلية"), l("Register your household with your commune or district.", "Inscrivez votre foyer auprès de votre commune ou arrondissement.", "سجل أسرتك لدى جماعتك أو مقاطعتك."), [DOC.id, DOC.address, DOC.familyBook], "https://www.collectivites-territoriales.gov.ma/"),
    request("public-gathering-permit", l("Public gathering permit", "Autorisation de rassemblement public", "ترخيص التجمعات العمومية"), l("Prepare an authorisation request for a public event.", "Préparez une demande d'autorisation pour une manifestation publique.", "حضّر طلب ترخيص لتظاهرة عمومية."), [DOC.id, l("The date, place and purpose of the event", "La date, le lieu et l'objet de l'événement", "تاريخ التظاهرة ومكانها وموضوعها")]),
    request("civil-protection-inspection", l("Civil protection", "Protection civile", "الوقاية المدنية"), l("Ask for a fire safety inspection or a civil protection service. For an emergency, call 15.", "Demandez une inspection de sécurité incendie ou un service de protection civile. En urgence, appelez le 15.", "اطلب معاينة للسلامة من الحريق أو خدمة من الوقاية المدنية. في الحالات المستعجلة اتصل بالرقم 15."), [DOC.id, l("The address and use of the building", "L'adresse et l'usage du bâtiment", "عنوان البناية واستعمالها")]),
  ],
};
