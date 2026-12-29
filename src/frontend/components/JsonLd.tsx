import React from 'react';

/** schema.org data; "<" is escaped so text can never close the script element */
export const JsonLd: React.FC<{ data: object[] }> = ({ data }) => (
  <>
    {data.map((item, index) => (
      <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, '\\u003c') }} />
    ))}
  </>
);
