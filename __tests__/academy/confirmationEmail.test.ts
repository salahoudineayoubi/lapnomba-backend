/**
 * E-mail de confirmation Academy après paiement : contenu (4 langues), envoi unique
 * (même en concurrence webhook + page de retour), nouvel essai si l'envoi échoue.
 * Modèles et SMTP mockés : aucune base ni réseau.
 */

const mockSendMail = jest.fn();
jest.mock("../../src/utils/sendMail", () => ({ __esModule: true, sendMail: (...a: any[]) => mockSendMail(...a) }));

// Paiement en mémoire : findOneAndUpdate reproduit la réservation atomique de MongoDB.
let mockPayment: any;
jest.mock("../../src/models/acdemy/payment", () => ({
  __esModule: true,
  default: {
    findOneAndUpdate: jest.fn(async (filter: any, update: any) => {
      const p = mockPayment;
      if (!p || String(p._id) !== String(filter._id) || p.status !== filter.status) return null;
      if (filter.confirmationEmailSentAt?.$exists === false && p.confirmationEmailSentAt) return null;
      Object.assign(p, update.$set);
      return { ...p };
    }),
    updateOne: jest.fn(async (_f: any, update: any) => {
      if (update.$unset?.confirmationEmailSentAt) delete mockPayment.confirmationEmailSentAt;
      return { acknowledged: true };
    }),
  },
}));

let mockEnrollment: any;
jest.mock("../../src/models/acdemy/enrollment", () => ({
  __esModule: true,
  default: { findById: jest.fn(async () => mockEnrollment) },
}));

let mockApplication: any;
jest.mock("../../src/models/acdemy/application", () => ({
  __esModule: true,
  default: { findById: jest.fn(async () => mockApplication) },
}));

jest.mock("../../src/utils/logger", () => ({ __esModule: true, default: { info: jest.fn(), error: jest.fn(), warn: jest.fn() } }));

import {
  buildAcademyConfirmationEmail,
  normalizeAcademyLanguage,
  sendAcademyConfirmationOnce,
} from "../../src/services/academyPayment/confirmationEmail";

const data = {
  name: "Awa Njoya",
  program: "Développement Web & Mobile",
  amount: 100000,
  currency: "XAF",
  method: "momo",
  reference: "LNA-ACA-123-ABCD",
  paidAt: new Date("2026-12-22T10:00:00Z"),
};

beforeEach(() => {
  mockSendMail.mockReset().mockResolvedValue({ messageId: "x" });
  mockPayment = { _id: "pay1", enrollmentId: "enr1", applicationId: "app1", status: "completed", amount: 100000, currency: "XAF", method: "momo", providerReference: "LNA-ACA-123-ABCD", paidAt: data.paidAt };
  mockEnrollment = { _id: "enr1", applicationId: "app1", email: "awa@example.com", studentName: "Awa Njoya", phone: "+237600000000", selectedTrack: "Développement Web & Mobile" };
  mockApplication = { _id: "app1", language: "fr" };
  delete process.env.ACADEMY_NOTIFICATION_EMAIL;
});

const flush = () => new Promise((r) => setImmediate(r));

describe("buildAcademyConfirmationEmail", () => {
  it("contient le programme, le montant en FCFA, la référence et le moyen de paiement (fr)", () => {
    const m = buildAcademyConfirmationEmail("fr", data);
    expect(m.subject).toBe("Inscription confirmée : Développement Web & Mobile — Lap Nomba Academy");
    expect(m.text).toContain("Bonjour Awa Njoya,");
    expect(m.text).toContain("100 000 FCFA");
    expect(m.text).toContain("LNA-ACA-123-ABCD");
    expect(m.text).toContain("MTN Mobile Money");
    expect(m.text).toContain("academy@lapnomba.org");
    expect(m.html).toContain("Développement Web &amp; Mobile");
  });

  it("existe dans les 4 langues ; l'arabe est en RTL", () => {
    expect(buildAcademyConfirmationEmail("en", data).subject).toMatch(/^Enrolment confirmed/);
    expect(buildAcademyConfirmationEmail("tr", data).subject).toMatch(/^Kaydınız onaylandı/);
    const ar = buildAcademyConfirmationEmail("ar", data);
    expect(ar.subject).toMatch(/^تم تأكيد التسجيل/);
    expect(ar.html).toContain('dir="rtl"');
  });

  it("échappe le HTML venant des données", () => {
    const m = buildAcademyConfirmationEmail("fr", { ...data, name: "<script>x</script>" });
    expect(m.html).not.toContain("<script>");
  });

  it("normalise la langue (défaut : français)", () => {
    expect(normalizeAcademyLanguage("en-GB")).toBe("en");
    expect(normalizeAcademyLanguage("de")).toBe("fr");
    expect(normalizeAcademyLanguage(undefined)).toBe("fr");
  });
});

describe("sendAcademyConfirmationOnce", () => {
  it("envoie l'e-mail à l'apprenant puis notifie l'équipe Academy", async () => {
    expect(await sendAcademyConfirmationOnce("pay1")).toBe(true);
    await flush();
    expect(mockSendMail).toHaveBeenCalledTimes(2);
    expect(mockSendMail.mock.calls[0][0].to).toBe("awa@example.com");
    expect(mockSendMail.mock.calls[0][0].replyTo).toBe("academy@lapnomba.org");
    expect(mockSendMail.mock.calls[1][0].to).toBe("academy@lapnomba.org");
    expect(mockSendMail.mock.calls[1][0].subject).toContain("Inscription payée");
    expect(mockPayment.confirmationEmailSentAt).toBeInstanceOf(Date);
  });

  it("utilise la langue choisie à l'inscription", async () => {
    mockApplication.language = "en";
    await sendAcademyConfirmationOnce("pay1");
    expect(mockSendMail.mock.calls[0][0].subject).toMatch(/^Enrolment confirmed/);
  });

  it("n'envoie qu'une fois, même si webhook et page de retour confirment en même temps", async () => {
    const results = await Promise.all([sendAcademyConfirmationOnce("pay1"), sendAcademyConfirmationOnce("pay1"), sendAcademyConfirmationOnce("pay1")]);
    await flush();
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(mockSendMail.mock.calls.filter((c) => c[0].to === "awa@example.com")).toHaveLength(1);
    // Vérification ultérieure : toujours rien de plus.
    expect(await sendAcademyConfirmationOnce("pay1")).toBe(false);
  });

  it("n'envoie rien si le paiement n'est pas confirmé", async () => {
    mockPayment.status = "pending";
    expect(await sendAcademyConfirmationOnce("pay1")).toBe(false);
    expect(mockSendMail).not.toHaveBeenCalled();
  });

  it("libère la réservation si l'envoi échoue, pour réessayer plus tard", async () => {
    mockSendMail.mockRejectedValueOnce(new Error("SMTP down"));
    expect(await sendAcademyConfirmationOnce("pay1")).toBe(false);
    expect(mockPayment.confirmationEmailSentAt).toBeUndefined();
    expect(await sendAcademyConfirmationOnce("pay1")).toBe(true);
  });

  it("utilise ACADEMY_NOTIFICATION_EMAIL si défini", async () => {
    process.env.ACADEMY_NOTIFICATION_EMAIL = "inscriptions@lapnomba.org";
    await sendAcademyConfirmationOnce("pay1");
    await flush();
    expect(mockSendMail.mock.calls[1][0].to).toBe("inscriptions@lapnomba.org");
  });
});

describe("robustesse", () => {
  it("ne rejette jamais, même si la base renvoie une erreur (appel sans await)", async () => {
    const Payment = require("../../src/models/acdemy/payment").default;
    Payment.findOneAndUpdate.mockRejectedValueOnce(new Error("Mongo down"));
    await expect(sendAcademyConfirmationOnce("pay1")).resolves.toBe(false);
    expect(mockSendMail).not.toHaveBeenCalled();
  });
});
