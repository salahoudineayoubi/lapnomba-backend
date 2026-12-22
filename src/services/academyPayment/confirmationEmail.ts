import AcademyPayment from "../../models/acdemy/payment";
import AcademyEnrollment from "../../models/acdemy/enrollment";
import AcademyApplication from "../../models/acdemy/application";
import logger from "../../utils/logger";
import { sendMail } from "../../utils/sendMail";

/**
 * E-mail de confirmation après un paiement Academy réussi.
 *
 * - Envoyé UNE seule fois par paiement, même si le webhook Smobilpay et la vérification
 *   depuis la page de retour arrivent en même temps : le paiement est « réservé » de façon
 *   atomique (confirmationEmailSentAt) avant l'envoi, et libéré si l'envoi échoue pour
 *   qu'une vérification suivante réessaie.
 * - Dans la langue du site au moment de l'inscription (application.language), français par défaut.
 * - L'équipe Academy reçoit en parallèle une notification de nouvelle inscription payée.
 */

export const ACADEMY_LANGUAGES = ["fr", "en", "tr", "ar"] as const;
export type AcademyLanguage = (typeof ACADEMY_LANGUAGES)[number];

export const normalizeAcademyLanguage = (value?: string | null): AcademyLanguage => {
  const code = String(value || "").trim().toLowerCase().slice(0, 2);
  return (ACADEMY_LANGUAGES as readonly string[]).includes(code) ? (code as AcademyLanguage) : "fr";
};

const ACADEMY_URL = "https://academy.lapnomba.org";
const DEFAULT_TEAM_EMAIL = "academy@lapnomba.org";
/** Adresse de l'équipe Academy (notifications, réponses des apprenants). */
const teamEmail = () => (process.env.ACADEMY_NOTIFICATION_EMAIL || "").trim() || DEFAULT_TEAM_EMAIL;

type Copy = {
  subject: (program: string) => string;
  title: string;
  hello: (name: string) => string;
  confirmed: (program: string) => string;
  summaryTitle: string;
  labels: { program: string; amount: string; method: string; reference: string; date: string };
  nextTitle: string;
  next: string[];
  keep: string;
  help: (email: string) => string;
  closing: string;
  intl: string;
  dir: "ltr" | "rtl";
};

const COPY: Record<AcademyLanguage, Copy> = {
  fr: {
    subject: (p) => `Inscription confirmée : ${p} — Lap Nomba Academy`,
    title: "Bienvenue à la Lap Nomba Academy",
    hello: (n) => `Bonjour ${n},`,
    confirmed: (p) => `Nous avons bien reçu votre paiement : votre inscription à la formation « ${p} » est confirmée.`,
    summaryTitle: "Récapitulatif",
    labels: { program: "Formation", amount: "Montant payé", method: "Moyen de paiement", reference: "Référence", date: "Date" },
    nextTitle: "Et maintenant ?",
    next: [
      "Notre équipe vous contacte dans les prochains jours avec la date de démarrage et vos accès.",
      "Vous rejoindrez ensuite la communauté privée de votre promotion.",
      "Pendant 12 mois : cours en ligne, projets pratiques et accompagnement par des formateurs et des mentors.",
    ],
    keep: "Conservez cet e-mail : il fait office de justificatif de paiement.",
    help: (e) => `Une question ? Répondez simplement à cet e-mail ou écrivez-nous à ${e}.`,
    closing: "À très vite,\nL'équipe Lap Nomba Academy",
    intl: "fr-FR",
    dir: "ltr",
  },
  en: {
    subject: (p) => `Enrolment confirmed: ${p} — Lap Nomba Academy`,
    title: "Welcome to Lap Nomba Academy",
    hello: (n) => `Hello ${n},`,
    confirmed: (p) => `We have received your payment: your enrolment in the "${p}" programme is confirmed.`,
    summaryTitle: "Summary",
    labels: { program: "Programme", amount: "Amount paid", method: "Payment method", reference: "Reference", date: "Date" },
    nextTitle: "What happens next?",
    next: [
      "Our team will contact you in the coming days with your start date and access details.",
      "You will then join your cohort's private community.",
      "For 12 months: online classes, hands-on projects and support from trainers and mentors.",
    ],
    keep: "Please keep this email: it serves as your proof of payment.",
    help: (e) => `Any question? Simply reply to this email or write to us at ${e}.`,
    closing: "See you soon,\nThe Lap Nomba Academy team",
    intl: "en-GB",
    dir: "ltr",
  },
  tr: {
    subject: (p) => `Kaydınız onaylandı: ${p} — Lap Nomba Academy`,
    title: "Lap Nomba Academy'ye hoş geldiniz",
    hello: (n) => `Merhaba ${n},`,
    confirmed: (p) => `Ödemenizi aldık: "${p}" programına kaydınız onaylandı.`,
    summaryTitle: "Özet",
    labels: { program: "Program", amount: "Ödenen tutar", method: "Ödeme yöntemi", reference: "Referans", date: "Tarih" },
    nextTitle: "Sırada ne var?",
    next: [
      "Ekibimiz önümüzdeki günlerde başlangıç tarihi ve erişim bilgilerinizle sizinle iletişime geçecek.",
      "Ardından döneminizin özel topluluğuna katılacaksınız.",
      "12 ay boyunca: çevrimiçi dersler, uygulamalı projeler ve eğitmen ile mentor desteği.",
    ],
    keep: "Lütfen bu e-postayı saklayın: ödeme belgeniz yerine geçer.",
    help: (e) => `Bir sorunuz mu var? Bu e-postayı yanıtlayın veya ${e} adresine yazın.`,
    closing: "Yakında görüşmek üzere,\nLap Nomba Academy ekibi",
    intl: "tr-TR",
    dir: "ltr",
  },
  ar: {
    subject: (p) => `تم تأكيد التسجيل: ${p} — Lap Nomba Academy`,
    title: "مرحبًا بك في Lap Nomba Academy",
    hello: (n) => `مرحبًا ${n}،`,
    confirmed: (p) => `استلمنا دفعتك: تم تأكيد تسجيلك في برنامج «${p}».`,
    summaryTitle: "ملخص",
    labels: { program: "البرنامج", amount: "المبلغ المدفوع", method: "وسيلة الدفع", reference: "المرجع", date: "التاريخ" },
    nextTitle: "ما الخطوة التالية؟",
    next: [
      "سيتواصل معك فريقنا خلال الأيام القادمة لإبلاغك بتاريخ البدء وبيانات الدخول.",
      "ستنضم بعد ذلك إلى المجتمع الخاص بدفعتك.",
      "لمدة 12 شهرًا: دروس عبر الإنترنت، مشاريع عملية، ومرافقة من مدرّبين وموجّهين.",
    ],
    keep: "يرجى الاحتفاظ بهذا البريد: فهو بمثابة إثبات للدفع.",
    help: (e) => `لديك سؤال؟ ردّ على هذا البريد أو راسلنا على ${e}.`,
    closing: "إلى اللقاء قريبًا،\nفريق Lap Nomba Academy",
    intl: "ar",
    dir: "rtl",
  },
};

const METHOD_LABELS: Record<string, string> = {
  momo: "MTN Mobile Money",
  orange_money: "Orange Money",
  card: "Carte bancaire",
  bank_transfer: "Virement",
  cash: "Espèces",
  international: "International",
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type ConfirmationData = {
  name: string;
  program: string;
  amount: number;
  currency: string;
  method: string;
  reference: string;
  paidAt: Date;
};

export const formatAcademyAmount = (amount: number, currency: string, intl = "fr-FR") => {
  const n = Number(amount || 0).toLocaleString(intl, { maximumFractionDigits: 0 }).replace(/[\u202f\u00a0]/g, " ");
  return `${n} ${currency === "XAF" ? "FCFA" : currency}`;
};

/** Construit l'e-mail (sujet, texte, HTML) — pur, testable sans base ni SMTP. */
export const buildAcademyConfirmationEmail = (lang: AcademyLanguage, d: ConfirmationData) => {
  const c = COPY[lang];
  const email = teamEmail();
  const name = d.name?.trim() || "";
  const amount = formatAcademyAmount(d.amount, d.currency, c.intl === "ar" ? "fr-FR" : c.intl);
  const date = d.paidAt.toLocaleDateString(c.intl === "ar" ? "ar" : c.intl, { day: "numeric", month: "long", year: "numeric" });
  const rows: [string, string][] = [
    [c.labels.program, d.program],
    [c.labels.amount, amount],
    [c.labels.method, METHOD_LABELS[d.method] || d.method],
    [c.labels.reference, d.reference],
    [c.labels.date, date],
  ];

  const text = [
    c.hello(name),
    "",
    c.confirmed(d.program),
    "",
    `${c.summaryTitle} :`,
    ...rows.map(([k, v]) => `- ${k} : ${v}`),
    "",
    `${c.nextTitle}`,
    ...c.next.map((n) => `- ${n}`),
    "",
    c.keep,
    c.help(email),
    "",
    c.closing,
    ACADEMY_URL,
  ].join("\n");

  const align = c.dir === "rtl" ? "right" : "left";
  const html = `<div dir="${c.dir}" style="text-align:${align}">
<h1 style="font-size:22px;line-height:1.3;color:#111827;margin:8px 0 16px">${esc(c.title)}</h1>
<p style="margin:0 0 12px">${esc(c.hello(name))}</p>
<p style="margin:0 0 20px">${esc(c.confirmed(d.program))}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e5e7eb;border-radius:10px;margin:0 0 20px">
<tr><td colspan="2" style="padding:12px 16px;font-weight:bold;color:#4143B7;border-bottom:1px solid #e5e7eb">${esc(c.summaryTitle)}</td></tr>
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:8px 16px;color:#6b7280;width:45%">${esc(k)}</td><td style="padding:8px 16px;font-weight:bold;color:#111827" dir="auto">${esc(v)}</td></tr>`
  )
  .join("\n")}
</table>
<p style="margin:0 0 8px;font-weight:bold;color:#111827">${esc(c.nextTitle)}</p>
<ul style="margin:0 0 20px;padding-${c.dir === "rtl" ? "right" : "left"}:20px">${c.next.map((n) => `<li style="margin:0 0 6px">${esc(n)}</li>`).join("")}</ul>
<p style="margin:0 0 8px;color:#374151">${esc(c.keep)}</p>
<p style="margin:0 0 20px;color:#374151">${esc(c.help(email))}</p>
<p style="margin:0 0 20px;white-space:pre-line">${esc(c.closing)}</p>
<p style="margin:0"><a href="${ACADEMY_URL}" style="color:#4143B7;font-weight:bold">academy.lapnomba.org</a></p>
</div>`;

  return { subject: c.subject(d.program), text, html };
};

const buildTeamEmail = (d: ConfirmationData & { email: string; phone?: string; lang: string }) => {
  const amount = formatAcademyAmount(d.amount, d.currency);
  const text = [
    "Nouvelle inscription Academy payée.",
    "",
    `- Apprenant : ${d.name}`,
    `- E-mail : ${d.email}`,
    `- Téléphone : ${d.phone || "-"}`,
    `- Formation : ${d.program}`,
    `- Montant : ${amount} (${METHOD_LABELS[d.method] || d.method})`,
    `- Référence : ${d.reference}`,
    `- Langue : ${d.lang}`,
    "",
    "Un e-mail de confirmation lui a été envoyé automatiquement. Prochaine étape : lui communiquer la date de démarrage et ses accès.",
  ].join("\n");
  return { subject: `[Academy] Inscription payée : ${d.name} — ${d.program}`, text };
};

/**
 * Envoie l'e-mail de confirmation (et la notification équipe) si ce paiement est confirmé
 * et que rien n'a encore été envoyé. Ne lève jamais : une erreur est journalisée.
 * Retourne true si l'e-mail apprenant est parti lors de cet appel.
 */
export const sendAcademyConfirmationOnce = async (paymentId: string): Promise<boolean> => {
  // Réservation atomique : un seul appel peut passer, même en concurrence.
  let payment: any;
  try {
    payment = await AcademyPayment.findOneAndUpdate(
      { _id: paymentId, status: "completed", confirmationEmailSentAt: { $exists: false } },
      { $set: { confirmationEmailSentAt: new Date() } },
      { new: true }
    );
  } catch (err) {
    // Appelée sans await (« void ») : ne doit jamais rejeter, sinon le processus Node peut s'arrêter.
    logger.error("E-mail de confirmation Academy : réservation impossible", { academyPaymentId: paymentId, error: err instanceof Error ? err.message : err });
    return false;
  }
  if (!payment) return false;

  try {
    const enrollment: any = await AcademyEnrollment.findById(payment.enrollmentId);
    if (!enrollment?.email) throw new Error("Inscription ou e-mail introuvable");
    const application: any = payment.applicationId || enrollment.applicationId
      ? await AcademyApplication.findById(payment.applicationId || enrollment.applicationId)
      : null;
    const lang = normalizeAcademyLanguage(application?.language);

    const data: ConfirmationData = {
      name: enrollment.studentName,
      program: enrollment.selectedTrack,
      amount: payment.amount,
      currency: payment.currency || "XAF",
      method: payment.method,
      reference: payment.providerReference || String(payment._id),
      paidAt: payment.paidAt || new Date(),
    };

    const mail = buildAcademyConfirmationEmail(lang, data);
    await sendMail({ to: enrollment.email, subject: mail.subject, text: mail.text, html: mail.html, replyTo: teamEmail() });
    logger.info("E-mail de confirmation Academy envoyé", { academyPaymentId: String(payment._id), lang });

    // Notification équipe : n'empêche jamais la confirmation apprenant.
    const team = buildTeamEmail({ ...data, email: enrollment.email, phone: enrollment.phone, lang });
    sendMail({ to: teamEmail(), subject: team.subject, text: team.text, replyTo: enrollment.email }).catch((err) =>
      logger.error("Échec de la notification équipe Academy", { error: err instanceof Error ? err.message : err })
    );
    return true;
  } catch (err) {
    // Libère la réservation : la prochaine vérification du paiement réessaiera.
    try {
      await AcademyPayment.updateOne({ _id: payment._id }, { $unset: { confirmationEmailSentAt: 1 } });
    } catch {
      // ignorée : journalisée ci-dessous
    }
    logger.error("Échec de l'e-mail de confirmation Academy", {
      academyPaymentId: String(payment._id),
      error: err instanceof Error ? err.message : err,
    });
    return false;
  }
};
