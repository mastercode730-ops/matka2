// src/data/blogs.js
// Editorial articles for matkasatta.guru (Matka Guru)

export const BLOG_POSTS = [
  {
    slug: "fake-result-websites-warning-signs",
    path: "/fake-result-websites-warning-signs/",
    title:
      "Fake Result Websites: 7 Warning Signs That an Online Page May Be Unreliable",
    seoTitle:
      "Fake Result Websites: 7 Warning Signs That an Online Page May Be Unreliable",
    metaDescription:
      "Copied updates, missing timestamps and suspicious pop-ups can signal an unreliable result page. Learn seven warning signs before trusting online information.",
    primaryKeyword: "fake result websites warning signs",
    supportingKeywords: [
      "online result scam",
      "fake website warning signs",
      "verify website information",
      "cyber safety India",
    ],
    searchIntent: "Informational / consumer awareness",
    category: "Editorial Article",
    author: "Matka Guru Editorial Desk",
    publishedDate: "26 November 2026",
    publishedDateISO: "2026-11-26",
    updatedDate: "26 November 2026",
    updatedDateISO: "2026-11-26",
    readTime: "Quick read",
    image: "/images/matkasatta-guru-26-nov-2026.webp",
    imageAlt:
      "Internet user reviewing a suspicious warning message on a computer screen",
    imageCaption:
      "A warning symbol on a screen represents the need to verify unfamiliar online pages.",
    excerpt:
      "Copied updates, missing timestamps and suspicious pop-ups can signal an unreliable result page. Learn seven warning signs before trusting online information.",
    sections: [
      {
        heading: "Not every page that looks official is trustworthy",
        paragraphs: [
          "An unfamiliar website can copy logos, colours and page layouts to appear genuine. The design alone does not prove that its information is accurate or that the operator is identifiable.",
          "Readers should look beyond the headline and check the details behind the page.",
        ],
      },
      {
        heading: "Seven warning signs",
        orderedList: [
          "No clear publication date or update time.",
          "No explanation of where the information came from.",
          "Identical wording repeated across unrelated websites.",
          "Contact details that do not identify a responsible publisher.",
          "Pop-ups that pressure visitors to act immediately.",
          "Requests for OTPs, passwords, UPI PINs or unnecessary personal details.",
          "No correction policy or way to report an error.",
        ],
      },
      {
        heading: "What to do if a page looks suspicious",
        paragraphs: [
          "Do not download unknown files or share identity documents just because a page asks. Avoid entering payment credentials or one-time passwords into unfamiliar forms.",
          "Save the page address and relevant screenshots if you need to report it. If money or account access is at risk, contact your bank or payment provider through its official app or verified contact channel.",
        ],
      },
      {
        heading: "The takeaway",
        paragraphs: [
          "Trust is earned through transparent sourcing, consistent corrections and responsible handling of user information. If a page hides who runs it or pressures you to share sensitive details, leave it and verify independently.",
        ],
      },
    ],
    sources: [
      {
        label: "CERT-In – Security advisories",
        url: "https://www.cert-in.org.in/",
      },
      {
        label: "National Cyber Crime Reporting Portal",
        url: "https://cybercrime.gov.in/",
      },
    ],
    editorialNote:
      "Prepared from the cited sources available on 26 November 2026. This article is independent informational journalism and a general consumer-awareness summary, not legal advice.",
  },
];

export function findBlogByPath(pathname) {
  const clean = pathname.toLowerCase().replace(/^\/+|\/+$/g, "");
  const normalized = clean.startsWith("blog/") ? clean.slice(5) : clean;
  return BLOG_POSTS.find((post) => post.slug.toLowerCase() === normalized) || null;
}
