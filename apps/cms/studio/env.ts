const required = (name: string, value: string | undefined) =>
{
  if (!value) throw new Error(`${name} is not set`);
  return value;
};


// The build only replaces literal `process.env.SANITY_STUDIO_*` accesses,
// so `process.env[name]` is undefined in the deployed bundle:
export const projectId = required('SANITY_STUDIO_PROJECT_ID', process.env.SANITY_STUDIO_PROJECT_ID);
export const dataset = required('SANITY_STUDIO_DATASET', process.env.SANITY_STUDIO_DATASET);
