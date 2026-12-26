/** Turns the shared profile inputs into the body the API expects. */
export function readProfileForm(form) {
  const data = new FormData(form);
  return {
    headline: data.get('headline'),
    education: data.get('education'),
    location: data.get('location'),
    topics: data.get('topics').split(',').map((topic) => topic.trim()).filter(Boolean),
    linkedinUrl: data.get('linkedinUrl').trim(),
    acceptsSessions: data.has('acceptsSessions'),
  };
}
