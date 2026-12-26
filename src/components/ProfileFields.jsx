import React from 'react';
import { Checkbox, Field } from './ui';

/** Profile inputs shared by "Add your profile" and the alumni's own edit form. */
export default function ProfileFields({ values = {}, errors = {} }) {
  return (
    <>
      <Field label="Current role" name="headline" required maxLength={120} autoComplete="organization-title"
        defaultValue={values.headline} error={errors.headline} hint="For example: PhD student, TU Munich" />
      <Field label="Education at UIU" name="education" required maxLength={120}
        defaultValue={values.education} error={errors.education} hint="Your programme and batch" />
      <Field label="City and country" name="location" required maxLength={100}
        defaultValue={values.location} error={errors.location} />
      <Field label="Topics you can help with" name="topics" defaultValue={values.topics?.join(', ')}
        error={errors.topics} hint="Up to 6, separated by commas" />
      <Field label="LinkedIn link (optional)" name="linkedinUrl" type="url" placeholder="https://www.linkedin.com/in/your-name"
        defaultValue={values.linkedinUrl || ''} error={errors.linkedinUrl} />
      <Checkbox name="acceptsSessions" defaultChecked={values.acceptsSessions}
        label="Let SIAS members book counselling sessions with me" />
    </>
  );
}
