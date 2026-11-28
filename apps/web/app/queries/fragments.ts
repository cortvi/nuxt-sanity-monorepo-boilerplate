export const SEO_FRAGMENT = /* groq */ `
  "title": seo.title.text[language == $locale][0].value,
  "ignoreFormat": seo.title.ignoreFormat,
  "description": seo.description[language == $locale][0].value,
  "image": seo.image
`;

/** Projects an image with its blur-up thumbnail. Pass the result to `toMediaImage` */
export const IMAGE_FRAGMENT = /* groq */ `
 ...,
 "lqip": asset->metadata.lqip,
`;
