import { useState } from 'react';
import Form from '@rjsf/core';
import type { RJSFSchema } from '@rjsf/utils';
import validator from '@rjsf/validator-ajv8';
import claimSchema from './schemas/vehicle-damage-claim.schema.json';

const schema = claimSchema as RJSFSchema;

export function App() {
  const [submitted, setSubmitted] = useState<unknown>(null);

  return (
    <main style={{ maxWidth: 480, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <Form
        schema={schema}
        validator={validator}
        // Turn off the browser's built-in validation popups so RJSF's own
        // (schema-based) error messages are the only ones shown on submit.
        noHtml5Validate
        onSubmit={({ formData }) => setSubmitted(formData)}
      />
      {submitted !== null && (
        <p role="status">Claim submitted: {JSON.stringify(submitted)}</p>
      )}
    </main>
  );
}
