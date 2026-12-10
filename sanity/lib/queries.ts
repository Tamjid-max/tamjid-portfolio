import { defineQuery } from "next-sanity";

// Reusable projections
const IMG = `{alt, "url": asset->url, "lqip": asset->metadata.lqip, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}`;
const FILE = `asset->url`;
const ORDER = `order(coalesce(order, 9999) asc`;
const BODY = `body[]{..., _type == "image" => {..., "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}}`;

export const settingsQuery = defineQuery(`*[_type == "siteSettings"][0]{title, description, keywords, footerNote, contactFormEnabled, "ogImage": ogImage${IMG}}`);

export const profileQuery = defineQuery(`*[_type == "profile"][0]{
  name, headline, affiliation, location, shortBio, bio, researchInterests, hobbies[]{_key, title, items}, seeking,
  "email": select(showEmail == true => email, null),
  socialLinks[]{platform, url},
  "photo": photo${IMG},
  "heroPortrait": heroPortrait${IMG}, "heroHotspot": heroPortrait.hotspot{x, y}, tagline,
  "cvUrl": cv.${FILE}
}`);

const RESEARCH_CARD = `_id, title, "slug": slug.current, summary, status, startDate, endDate, technologies, keyResults, "coverImage": coverImage${IMG}`;
const PROJECT_CARD = `_id, title, "slug": slug.current, summary, category, startDate, endDate, technologies, repoUrl, demoUrl, "coverImage": coverImage${IMG}`;
const PUBLICATION = `_id, title, authors, type, status, venue, year, doi, url, abstract, "pdfUrl": pdf.${FILE}, "research": research->{title, "slug": slug.current}`;
const TIMELINE = `_id, role, organization, type, location, startDate, endDate, description, highlights, url, links[]{_key, label, url}, "logo": logo${IMG}`;
const ACHIEVEMENT = `_id, title, issuer, date, category, description, url, "image": image${IMG}`;

export const homeQuery = defineQuery(`{
  "research": *[_type == "research"] | order(coalesce(featured, false) desc, coalesce(order, 9999) asc, startDate desc)[0...3]{${RESEARCH_CARD}},
  "publications": *[_type == "publication"] | order(coalesce(featured, false) desc, year desc)[0...3]{${PUBLICATION}},
  "achievements": *[_type == "achievement"] | order(coalesce(featured, false) desc, date desc)[0...4]{${ACHIEVEMENT}},
  "education": *[_type == "education"] | ${ORDER}, startDate desc)[0]{degree, field, institution, endDate, expected},
  "projects": *[_type == "project"] | order(coalesce(featured, false) desc, coalesce(order, 9999) asc, startDate desc)[0...6]{${PROJECT_CARD}},
  "leadership": *[_type == "leadership"] | ${ORDER}, startDate desc)[0...4]{${TIMELINE}},
  "activities": *[_type == "activity" && defined(image.asset)] | order(coalesce(order, 9999) asc, date desc)[0...3]{_id, title, organization, role, date, "image": image${IMG}},
  "results": *[_type == "education" && defined(result)] | ${ORDER})[0...3]{degree, result},
  "eduJourney": *[_type == "education" && defined(startDate)] | order(startDate asc){_id, "title": institution, startDate, endDate, expected},
  "roleJourney": *[_type in ["leadership", "experience"] && defined(startDate)] | order(startDate asc){_id, "title": role, "org": organization, startDate, endDate},
  "counts": {
    "projects": count(*[_type == "project"]),
    "roles": count(*[_type in ["leadership", "experience"]]),
    "activities": count(*[_type in ["activity", "talk"]]),
    "research": count(*[_type == "research"])
  }
}`);

export const educationQuery = defineQuery(`*[_type == "education"] | ${ORDER}, startDate desc){_id, degree, field, institution, location, startDate, endDate, expected, result, description, highlights, "logo": logo${IMG}}`);

export const researchListQuery = defineQuery(`*[_type == "research"] | ${ORDER}, startDate desc){${RESEARCH_CARD}}`);
export const researchSlugsQuery = defineQuery(`*[_type == "research" && defined(slug.current)].slug.current`);
export const researchQuery = defineQuery(`*[_type == "research" && slug.current == $slug][0]{
  ${RESEARCH_CARD}, collaborators, links, ${BODY}, gallery[]${IMG},
  "publications": *[_type == "publication" && references(^._id)] | order(year desc){${PUBLICATION}},
  "projects": *[_type == "project" && references(^._id)]{${PROJECT_CARD}}
}`);

export const publicationsQuery = defineQuery(`*[_type == "publication"] | order(year desc, coalesce(order, 9999) asc){${PUBLICATION}}`);

export const projectListQuery = defineQuery(`*[_type == "project"] | ${ORDER}, startDate desc){${PROJECT_CARD}}`);
export const projectSlugsQuery = defineQuery(`*[_type == "project" && defined(slug.current)].slug.current`);
export const projectQuery = defineQuery(`*[_type == "project" && slug.current == $slug][0]{
  ${PROJECT_CARD}, ${BODY}, gallery[]${IMG}, "reportUrl": report.${FILE},
  "relatedResearch": relatedResearch[]->{title, "slug": slug.current}
}`);

export const experienceQuery = defineQuery(`*[_type == "experience"] | ${ORDER}, startDate desc){${TIMELINE}}`);
export const leadershipQuery = defineQuery(`*[_type == "leadership"] | ${ORDER}, startDate desc){${TIMELINE}}`);
export const achievementsQuery = defineQuery(`*[_type == "achievement"] | order(date desc){${ACHIEVEMENT}}`);
export const certificationsQuery = defineQuery(`*[_type == "certification"] | order(issueDate desc){_id, name, issuer, issueDate, credentialId, credentialUrl, skills, "fileUrl": certificate.${FILE}}`);
export const skillsQuery = defineQuery(`*[_type == "skillCategory"] | ${ORDER}, name asc){_id, name, skills}`);
export const activitiesQuery = defineQuery(`*[_type == "activity"] | order(date desc){_id, title, organization, role, date, description, url, "image": image${IMG}}`);
export const talksQuery = defineQuery(`*[_type == "talk"] | order(date desc){_id, title, type, event, date, location, description, url, "slidesUrl": slides.${FILE}, "image": image${IMG}}`);

export const sitemapQuery = defineQuery(`{
  "research": *[_type == "research" && defined(slug.current)]{"slug": slug.current, _updatedAt},
  "projects": *[_type == "project" && defined(slug.current)]{"slug": slug.current, _updatedAt}
}`);
