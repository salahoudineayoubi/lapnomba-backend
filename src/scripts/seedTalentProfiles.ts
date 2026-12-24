/**
 * Premiers profils publiés sur talents.lapnomba.org (Lap Nomba Engineering).
 *
 *   npm run seed:talents -- --dry-run   # vérifie les données, n'écrit rien
 *   npm run seed:talents                # crée ou met à jour (clé : slug)
 *   npm run seed:talents -- --only=<slug>   # un seul profil (n'écrase pas les autres, modifiés depuis l'admin)
 *
 * - Photos : URL Cloudinary déjà publiées (page « Nos leaders » et témoignages).
 * - Titres et présentations fournis dans les 4 langues (pas de traduction IA).
 * - consentObtained : accord des personnes confirmé par le coordinateur (2026-11-30).
 * - Compétences des trois talents hors CV : à relire depuis le back-office.
 */
import type { LocalizedText } from "../models/testimonial";

type Seed = {
  slug: string;
  displayName: string;
  fullName: string;
  photo: string;
  headline: LocalizedText & { fr: string };
  bio: LocalizedText & { fr: string };
  expertise: "web_mobile" | "data_ai" | "digital_marketing";
  skills: string[];
  seniority?: "junior" | "intermediate" | "senior";
  yearsExperience?: number;
  city?: string;
  country: string;
  spokenLanguages: string[];
  trainingProgram?: string;
  vetting: { training: boolean; projects: boolean; technicalAssessment: boolean; softSkills: boolean };
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  /** Défaut : disponible, toutes formules. Un mentor en poste ailleurs n'est pas présenté comme disponible. */
  availability?: "available" | "soon" | "unavailable";
  engagements?: string[];
  order: number;
};

export const TALENT_SEEDS: Seed[] = [
  {
    slug: "pemi-salaoudine",
    displayName: "Pemi Salaoudine",
    fullName: "Ayoubi Ben Ali Pemi Salaoudine",
    photo: "https://res.cloudinary.com/devs3tz3f/image/upload/v1795342538/leaders/dn8qdr7zizjy9vubdvs4.jpg",
    headline: {
      fr: "Machine Learning & IA · Data Analyst — Python, R, agents LLM",
      en: "Machine Learning & AI · Data Analyst — Python, R, LLM agents",
      tr: "Makine Öğrenmesi & Yapay Zekâ · Veri Analisti — Python, R, LLM ajanları",
      ar: "تعلّم الآلة والذكاء الاصطناعي · محلل بيانات — Python وR ووكلاء LLM",
    },
    bio: {
      fr: "Profil Machine Learning, IA et analyse de données, avec 4 ans d'expérience en ingénierie logicielle. Co-fondateur et CTO de KolayExpress, il y a conçu Kolay AI, un assistant en production : agents LLM reliés aux données de la plateforme, import de catalogues par IA, aide au sourcing et traduction automatique. Certifié Google « Data Analysis with R Programming » (Coursera, 2025), il participe à des compétitions Kaggle. Sa base full-stack (React, Node.js, GraphQL, MongoDB) lui permet de mener un projet IA de la donnée jusqu'à la mise en production. Il est aussi l'ingénieur de Rapid Cargo, le fondateur de NombaLink et le coordinateur général de la Lap Nomba Foundation, dont il a conçu les plateformes numériques.",
      en: "Machine learning, AI and data analysis profile with 4 years of software engineering experience. As co-founder and CTO of KolayExpress, he designed Kolay AI, an assistant running in production: LLM agents grounded in platform data, AI catalogue import, sourcing assistance and automatic translation. Google-certified in Data Analysis with R Programming (Coursera, 2025), he takes part in Kaggle competitions. His full-stack background (React, Node.js, GraphQL, MongoDB) lets him take an AI project from data to production. He is also the engineer behind Rapid Cargo, the founder of NombaLink and General Coordinator of the Lap Nomba Foundation, whose digital platforms he designed.",
      tr: "Yazılım mühendisliğinde 4 yıllık deneyime sahip makine öğrenmesi, yapay zekâ ve veri analizi profili. Kurucu ortağı ve CTO'su olduğu KolayExpress'te, üretimde çalışan Kolay AI asistanını tasarladı: platform verilerine dayanan LLM ajanları, yapay zekâ ile katalog aktarımı, tedarik desteği ve otomatik çeviri. Google'ın Data Analysis with R Programming sertifikasına sahip (Coursera, 2025) ve Kaggle yarışmalarına katılıyor. Full-stack altyapısı (React, Node.js, GraphQL, MongoDB) sayesinde bir yapay zekâ projesini veriden canlı ortama taşıyabiliyor. Aynı zamanda Rapid Cargo'nun mühendisi, NombaLink'in kurucusu ve dijital platformlarını tasarladığı Lap Nomba Foundation'ın Genel Koordinatörü.",
      ar: "ملف متخصص في تعلّم الآلة والذكاء الاصطناعي وتحليل البيانات، مع خبرة 4 سنوات في هندسة البرمجيات. شريك مؤسس ومدير تقني لـ KolayExpress، حيث صمّم المساعد Kolay AI العامل في بيئة الإنتاج: وكلاء LLM يعتمدون على بيانات المنصة، واستيراد الكتالوجات بالذكاء الاصطناعي، والمساعدة في التوريد، والترجمة الآلية. حاصل على شهادة Google في Data Analysis with R Programming ‏(Coursera، 2025) ويشارك في مسابقات Kaggle. تتيح له خلفيته المتكاملة (React وNode.js وGraphQL وMongoDB) قيادة مشروع الذكاء الاصطناعي من البيانات حتى الإنتاج. وهو أيضًا مهندس Rapid Cargo ومؤسس NombaLink والمنسق العام لمؤسسة لاب نومبا التي صمّم منصاتها الرقمية.",
    },
    expertise: "data_ai",
    skills: [
      "Machine learning",
      "Intelligence artificielle",
      "Analyse de données",
      "Python",
      "R",
      "SQL",
      "LLM / OpenAI API",
      "Agents IA",
      "Kaggle",
      "MongoDB",
      "Redis",
      "TypeScript",
      "React",
      "React Native",
      "Node.js",
      "GraphQL",
      "Docker",
      "CI/CD",
      "Git & GitHub",
      "Architecture produit",
    ],
    seniority: "senior",
    yearsExperience: 4,
    city: "Yaoundé",
    country: "Cameroun",
    spokenLanguages: ["Français", "Anglais"],
    vetting: { training: false, projects: true, technicalAssessment: false, softSkills: true },
    portfolioUrl: "https://salahoudine.me",
    githubUrl: "https://github.com/salahoudineayoubi",
    linkedinUrl: "https://www.linkedin.com/in/pemi-salaoudine-ayoubi-ben-ali/",
    order: 1,
  },
  {
    slug: "abasse-mounbagna",
    displayName: "Abasse Mounbagna",
    fullName: "Mounbagna Abdella Abasse",
    photo: "https://res.cloudinary.com/devs3tz3f/image/upload/v1794308598/testimonials/hb2qm1grxqg5tdnpzhkv.webp",
    headline: {
      fr: "Développeur web full-stack",
      en: "Full-stack web developer",
      tr: "Full-stack web geliştirici",
      ar: "مطوّر ويب متكامل (Full-stack)",
    },
    bio: {
      fr: "Développeur web full-stack avec 3 ans d'expérience. Formé à la Lap Nomba Foundation, il y a acquis les compétences et la confiance nécessaires pour se lancer dans le développement web ; il travaille aujourd'hui en entreprise sur des applications web, du front-end au back-end.",
      en: "Full-stack web developer with 3 years of experience. Trained at the Lap Nomba Foundation, where he gained the skills and confidence to get into web development, he now works at a company on web applications, from front end to back end.",
      tr: "3 yıllık deneyime sahip full-stack web geliştirici. Web geliştirmeye başlamak için gereken becerileri ve özgüveni Lap Nomba Foundation'daki eğitimde kazandı; bugün bir şirkette, ön yüzden arka yüze web uygulamaları üzerinde çalışıyor.",
      ar: "مطوّر ويب متكامل بخبرة 3 سنوات. تلقّى تدريبه في مؤسسة لاب نومبا حيث اكتسب المهارات والثقة اللازمة لدخول مجال تطوير الويب، ويعمل اليوم في شركة على تطبيقات الويب من الواجهة الأمامية إلى الخلفية.",
    },
    expertise: "web_mobile",
    skills: ["HTML & CSS", "JavaScript", "React", "Node.js", "Express.js", "MongoDB", "REST APIs", "Responsive design", "Git & GitHub"],
    seniority: "intermediate",
    yearsExperience: 3,
    country: "Cameroun",
    spokenLanguages: ["Français"],
    trainingProgram: "Lap Nomba Foundation — Développement web",
    vetting: { training: true, projects: true, technicalAssessment: false, softSkills: true },
    order: 2,
  },
  {
    slug: "assan-mbete",
    displayName: "Assan Mbete",
    fullName: "Njouenwet Mbete Assan Ousseni",
    photo: "https://res.cloudinary.com/devs3tz3f/image/upload/v1795342540/leaders/flc86cubiog0eraxyseo.jpg",
    headline: {
      fr: "Développeur web, IA & data — formateur",
      en: "Web developer, AI & data — trainer",
      tr: "Web geliştirici, yapay zekâ & veri — eğitmen",
      ar: "مطوّر ويب، ذكاء اصطناعي وبيانات — مدرّب",
    },
    bio: {
      fr: "Développeur web avec 2 ans d'expérience, spécialisé en intelligence artificielle et en science des données. Responsable de la formation à la Lap Nomba Foundation, il conçoit et anime des programmes qui donnent aux jeunes les compétences numériques essentielles : un profil qui sait à la fois construire et transmettre.",
      en: "Web developer with 2 years of experience, specialised in artificial intelligence and data science. As Head of Training at the Lap Nomba Foundation, he designs and runs programmes that give young people essential digital skills: someone who can both build and teach.",
      tr: "Yapay zekâ ve veri bilimi alanında uzmanlaşmış, 2 yıllık deneyime sahip web geliştirici. Lap Nomba Foundation'ın Eğitim Sorumlusu olarak gençlere temel dijital becerileri kazandıran programlar tasarlıyor ve yürütüyor: hem geliştiren hem de öğreten bir profil.",
      ar: "مطوّر ويب بخبرة سنتين، متخصص في الذكاء الاصطناعي وعلم البيانات. بصفته مسؤول التدريب في مؤسسة لاب نومبا، يصمّم ويقدّم برامج تمنح الشباب المهارات الرقمية الأساسية: ملف يجمع بين البناء ونقل المعرفة.",
    },
    expertise: "web_mobile",
    skills: ["HTML & CSS", "JavaScript", "React", "Node.js", "Python", "Data science", "Intelligence artificielle", "Git & GitHub", "Formation & pédagogie"],
    seniority: "junior",
    yearsExperience: 2,
    country: "Cameroun",
    spokenLanguages: ["Français", "Anglais"],
    vetting: { training: false, projects: true, technicalAssessment: false, softSkills: true },
    order: 3,
  },
  {
    slug: "abdou-rahaman-mounchili",
    displayName: "Abdou Rahaman Mounchili (Sudais)",
    fullName: "Mounchili Ndam Abdou Rahaman",
    photo: "https://res.cloudinary.com/devs3tz3f/image/upload/v1794308605/testimonials/moopwqmfovzaje6ua3ey.webp",
    headline: {
      fr: "Monteur vidéo & motion designer",
      en: "Video editor & motion designer",
      tr: "Video kurgucu & motion tasarımcı",
      ar: "مونتير فيديو ومصمم موشن جرافيك",
    },
    bio: {
      fr: "Expert en montage vidéo, licencié en génie logiciel. Il réalise des vidéos claires et rythmées pour les réseaux sociaux, la communication institutionnelle et les campagnes de sensibilisation, et met ses compétences au service de la Lap Nomba Foundation.",
      en: "Video editing expert with a degree in software engineering. He produces clear, well-paced videos for social media, institutional communication and awareness campaigns, and puts his skills to work for the Lap Nomba Foundation.",
      tr: "Yazılım mühendisliği lisansına sahip video kurgu uzmanı. Sosyal medya, kurumsal iletişim ve farkındalık kampanyaları için net ve ritmi iyi videolar hazırlıyor; becerilerini Lap Nomba Foundation için kullanıyor.",
      ar: "خبير في مونتاج الفيديو، حاصل على إجازة في هندسة البرمجيات. ينتج فيديوهات واضحة ومتقنة الإيقاع لوسائل التواصل الاجتماعي والتواصل المؤسسي وحملات التوعية، ويضع مهاراته في خدمة مؤسسة لاب نومبا.",
    },
    expertise: "digital_marketing",
    skills: ["Montage vidéo", "Motion design", "Étalonnage", "Sous-titrage", "Sound design", "Vidéos réseaux sociaux", "Storytelling vidéo", "Génie logiciel"],
    country: "Cameroun",
    spokenLanguages: ["Français"],
    vetting: { training: false, projects: true, technicalAssessment: false, softSkills: true },
    order: 4,
  },
  {
    // Mentor de la Lap Nomba Foundation (accord confirmé par le coordinateur, 2026-12-23).
    // Données publiques limitées : ni téléphone, ni adresse, ni e-mail.
    slug: "abdel-aziz-kamo-megna",
    displayName: "Abdel Aziz Kamo Megna",
    fullName: "Abdel Aziz Kamo Megna",
    photo: "https://res.cloudinary.com/devs3tz3f/image/upload/v1798005527/talents/abdel-aziz-kamo-megna.png",
    headline: {
      fr: "Ingénieur full-stack & IA — React, Node.js, Azure AI · Mentor Lap Nomba",
      en: "Full-stack & AI engineer — React, Node.js, Azure AI · Lap Nomba mentor",
      tr: "Full-stack & yapay zekâ mühendisi — React, Node.js, Azure AI · Lap Nomba mentoru",
      ar: "مهندس برمجيات متكامل وذكاء اصطناعي — React وNode.js وAzure AI · موجّه في لاب نومبا",
    },
    bio: {
      fr: "Ingénieur full-stack et IA basé à Mannheim, en Allemagne, avec plus de 4 ans d'expérience dans l'industrie. Il conçoit des applications web évolutives (React, Next.js, TypeScript, Node.js, GraphQL, Docker, Kubernetes) et des systèmes intelligents : orchestrateur de chatbots multi-agents pour l'analyse des défauts de production, lecture automatique de factures avec Azure AI Document Intelligence, agents IA d'optimisation de la planification avec Azure AI Foundry, signature électronique intégrée aux workflows MES. Mentor à la Lap Nomba Foundation, il accompagne les jeunes formés vers les standards de l'industrie internationale. Il parle français, anglais, turc et allemand.",
      en: "Full-stack and AI engineer based in Mannheim, Germany, with more than 4 years of industry experience. He builds scalable web applications (React, Next.js, TypeScript, Node.js, GraphQL, Docker, Kubernetes) and intelligent systems: a multi-agent chatbot orchestrator for production defect analysis, automated invoice reading with Azure AI Document Intelligence, AI agents that optimise work-order scheduling with Azure AI Foundry, and digital signatures integrated into MES workflows. As a mentor at the Lap Nomba Foundation, he helps trainees reach international industry standards. He speaks French, English, Turkish and German.",
      tr: "Almanya'nın Mannheim kentinde yaşayan, sektörde 4 yılı aşkın deneyime sahip full-stack ve yapay zekâ mühendisi. Ölçeklenebilir web uygulamaları (React, Next.js, TypeScript, Node.js, GraphQL, Docker, Kubernetes) ve akıllı sistemler geliştiriyor: üretim hatalarının analizi için çok ajanlı sohbet robotu orkestratörü, Azure AI Document Intelligence ile otomatik fatura okuma, Azure AI Foundry ile iş emri planlamasını optimize eden yapay zekâ ajanları ve MES süreçlerine entegre elektronik imza. Lap Nomba Foundation'da mentor olarak eğitim alan gençlerin uluslararası sektör standartlarına ulaşmasına yardım ediyor. Fransızca, İngilizce, Türkçe ve Almanca konuşuyor.",
      ar: "مهندس برمجيات متكامل وذكاء اصطناعي مقيم في مانهايم بألمانيا، يتمتع بخبرة تزيد على 4 سنوات في القطاع الصناعي. يبني تطبيقات ويب قابلة للتوسع (React وNext.js وTypeScript وNode.js وGraphQL وDocker وKubernetes) وأنظمة ذكية: منسّق روبوتات محادثة متعددة الوكلاء لتحليل عيوب الإنتاج، وقراءة آلية للفواتير عبر Azure AI Document Intelligence، ووكلاء ذكاء اصطناعي لتحسين جدولة أوامر العمل عبر Azure AI Foundry، وتوقيع إلكتروني مدمج في سير عمل MES. بصفته موجّهًا في مؤسسة لاب نومبا، يرافق الشباب المتدرّبين نحو معايير الصناعة الدولية. يتحدث الفرنسية والإنجليزية والتركية والألمانية.",
    },
    expertise: "web_mobile",
    skills: ["React", "Next.js", "TypeScript", "Node.js", "GraphQL", "Python", "C#", "MongoDB", "MySQL", "Docker", "Kubernetes", "Azure", "Azure AI Foundry", "LLMs & agents IA", "PyTorch", "TensorFlow"],
    seniority: "senior",
    yearsExperience: 4,
    city: "Mannheim",
    country: "Allemagne",
    spokenLanguages: ["Français", "Anglais", "Turc", "Allemand"],
    vetting: { training: false, projects: true, technicalAssessment: false, softSkills: false },
    availability: "unavailable",
    engagements: [],
    order: 5,
  },
];

/** Document Mongo prêt à écrire (publié, consenti, mis en avant). */
export const toDocument = (s: Seed) => ({
  slug: s.slug,
  displayName: s.displayName,
  fullName: s.fullName,
  photo: s.photo,
  headline: s.headline.fr,
  headlineI18n: s.headline,
  bio: s.bio.fr,
  bioI18n: s.bio,
  expertise: s.expertise,
  skills: s.skills,
  seniority: s.seniority,
  yearsExperience: s.yearsExperience,
  city: s.city,
  country: s.country,
  availability: s.availability ?? "available",
  engagements: s.engagements ?? ["full_time", "part_time", "project"],
  spokenLanguages: s.spokenLanguages,
  trainingProgram: s.trainingProgram,
  vetting: s.vetting,
  portfolioUrl: s.portfolioUrl,
  githubUrl: s.githubUrl,
  linkedinUrl: s.linkedinUrl,
  consentObtained: true,
  published: true,
  featured: true,
  order: s.order,
});

/** Mêmes limites que le formulaire admin (talentProfile/resolvers.ts). */
export const checkSeed = (s: Seed): string[] => {
  const errors: string[] = [];
  if (s.displayName.length > 80) errors.push("displayName > 80");
  for (const [k, v] of Object.entries(s.headline)) if (v && v.length > 120) errors.push(`headline.${k} > 120`);
  for (const [k, v] of Object.entries(s.bio)) if (v && v.length > 1500) errors.push(`bio.${k} > 1500`);
  if (s.skills.length > 20) errors.push("skills > 20");
  for (const sk of s.skills) if (sk.length > 40) errors.push(`skill « ${sk} » > 40`);
  if (!/^https:\/\//.test(s.photo)) errors.push("photo non https");
  return errors;
};

if (require.main === module) {
  (async () => {
    const only = process.argv.find((a) => a.startsWith("--only="))?.slice("--only=".length);
    const seeds = only ? TALENT_SEEDS.filter((s) => s.slug === only) : TALENT_SEEDS;
    if (only && !seeds.length) throw new Error(`Profil inconnu : ${only}`);
    const problems = seeds.flatMap((s) => checkSeed(s).map((e) => `${s.slug} : ${e}`));
    if (problems.length) throw new Error(`Données invalides :\n${problems.join("\n")}`);

    if (process.argv.includes("--dry-run")) {
      for (const s of seeds) console.log(`• ${s.order} ${s.slug} — ${s.headline.fr} (${s.skills.length} compétences)`);
      console.log(`Vérification OK : ${seeds.length} profils prêts (aucune écriture).`);
      return;
    }

    const mongoose = (await import("mongoose")).default;
    const { connectMongo } = await import("../data-source");
    const { TalentProfileModel } = await import("../models/talent_profile");

    await connectMongo();
    let created = 0;
    let updated = 0;
    for (const s of seeds) {
      const res = await TalentProfileModel.updateOne({ slug: s.slug }, { $set: toDocument(s) }, { upsert: true, runValidators: true });
      if (res.upsertedCount) created++;
      else updated++;
      console.log(`✓ ${s.slug}`);
    }
    console.log(`📦 Profils talents : ${created} créé(s), ${updated} mis à jour.`);
    await mongoose.disconnect();
    process.exit(0);
  })().catch((err) => {
    console.error("❌ Échec de l'import des profils talents :", err);
    process.exit(1);
  });
}
