const required = (name: string, value: string | undefined) =>
{
  if (!value) throw new Error(`${name} is not set`);
  return value;
};


export const projectId = required('SANITY_STUDIO_PROJECT_ID', process.env.SANITY_STUDIO_PROJECT_ID);
export const dataset = required('SANITY_STUDIO_DATASET', process.env.SANITY_STUDIO_DATASET);
