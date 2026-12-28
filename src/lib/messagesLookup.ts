import { ABOUT_COPY, EXPERIENCE_LIST, PROJECTS_LIST, SKILL_GROUPS } from "@/data/portfolioOsData"

export type PortfolioReply = { text: string; source: { label: string; href: string } | null }
type Fact = { text: string; keywords: string; source: { label: string; href: string } }
const stop = new Set("a an and are as at be can could did do does for from has have he her him his how i in is it me my of on or please she should tell that the their them there they this to us use was were what when where which who why will with would you your adrian cardona about any".split(" "))
function terms(text: string): string[] {
  return [...new Set((text.toLowerCase().match(/[a-z0-9+#.]+/g) || []).filter((word) => !stop.has(word)).map((word) => word.replace(/(?:ers|er|ing|tion|ates|ate|ed|es|s)$/, "")))].filter((word) => word.length > 1)
}
const education = ABOUT_COPY.educationDetail
const facts: Fact[] = [
  { text: `Adrian is a ${education.degree.replace("Bachelor of Science in ", "")} student at ${education.school}, graduating in ${education.graduation.replace("Expected ", "")}.`, keywords: "education school college study studying student degree graduation graduating graduate finish date may 2027", source: { label: "Education", href: "/?app=about&view=education" } },
  { text: ABOUT_COPY.availability.availableText, keywords: "availability available hiring full-time job roles seeking looking start career opportunities", source: { label: "About Adrian", href: "/" } },
  { text: ABOUT_COPY.intro, keywords: "introduction background overview profile building interests", source: { label: "About Adrian", href: "/" } },
  { text: `Email: ${ABOUT_COPY.profileDetail.email}`, keywords: "contact email reach talk connect hire interview", source: { label: "Email Adrian", href: `mailto:${ABOUT_COPY.profileDetail.email}` } },
  { text: ABOUT_COPY.profileDetail.githubUrl, keywords: "github repositories repo code source", source: { label: "GitHub", href: ABOUT_COPY.profileDetail.githubUrl } },
  { text: ABOUT_COPY.profileDetail.linkedinUrl, keywords: "linkedin professional profile", source: { label: "LinkedIn", href: ABOUT_COPY.profileDetail.linkedinUrl } },
  { text: "You can view or download Adrian’s resume here.", keywords: "resume cv curriculum vitae download pdf", source: { label: "Resume", href: "/?app=resume" } },
  ...EXPERIENCE_LIST.flatMap((role): Fact[] => {
    const source = { label: role.company, href: `/?app=experience&role=${role.id}` }
    const keywords = `${role.role} ${role.company} ${role.id}`
    return [
      { text: `${role.role} at ${role.company}. ${role.description}`, keywords: `${keywords} experience work responsibilities position role ${role.period}`, source },
      { text: `${role.role}: ${role.techTags.join(", ")}.`, keywords: `${keywords} tools technologies stack frameworks languages skills`, source },
      ...role.highlights.map((text) => ({ text, keywords, source })),
    ]
  }),
  ...PROJECTS_LIST.flatMap((project): Fact[] => {
    const source = { label: project.name, href: `/?app=projects&project=${project.id}` }
    return [
      { text: `${project.name}: ${project.tagline} ${project.description}`, keywords: `${project.name} project built building developed overview`, source },
      { text: `${project.name}: ${project.stack}.`, keywords: `${project.name} tools stack technologies frameworks languages`, source },
      { text: project.testingAndReliability, keywords: `${project.name} tests testing reliable reliability validation`, source },
      { text: project.problemSolved, keywords: `${project.name} problem solve purpose why`, source },
      ...project.engineeringDecisions.map((text) => ({ text, keywords: `${project.name} architecture engineering decisions`, source })),
    ]
  }),
  ...SKILL_GROUPS.flatMap((group) => group.items.map((skill) => ({ text: `${skill.name}: ${skill.context}.`, keywords: `${skill.name} ${group.title} ${(skill.keywords || []).join(" ")}`, source: { label: group.title, href: `/?app=skills&group=${group.id}` } }))),
]

/** Lightweight extractive lookup. Replies are source facts, not generated text. */
export function lookupPortfolio(question: string, previousQuestion = ""): PortfolioReply {
  let query = terms(question)
  if (/\b(that|those|this|it|they|he|his)\b/i.test(question) && previousQuestion) query = [...new Set([...query, ...terms(previousQuestion)])]
  if (!query.length) return { text: "Ask about Adrian’s education, experience, projects, skills, or availability.", source: null }
  const ranked = facts.map((fact, index) => {
    const keys = new Set(terms(fact.keywords))
    const body = new Set(terms(fact.text))
    const matched = query.filter((term) => keys.has(term) || body.has(term))
    const score = matched.reduce((value, term) => value + (keys.has(term) ? 3 : 1), 0)
    return { fact, index, score, coverage: matched.length / query.length }
  }).filter((item) => item.score > 0 && item.coverage >= 0.34).sort((a, b) => b.score - a.score || b.coverage - a.coverage || a.index - b.index)
  const best = ranked[0]?.fact
  if (!best) return { text: "I couldn’t find that in Adrian’s portfolio. For anything else, email cardonaadrian101@gmail.com.", source: { label: "Email Adrian", href: `mailto:${ABOUT_COPY.profileDetail.email}` } }
  const text = best.text.split(/(?<=[.!?])\s+(?=[A-Z])/).slice(0, 2).join(" ")
  return { text: text.length > 600 ? `${text.slice(0, 597).trimEnd()}…` : text, source: best.source }
}
