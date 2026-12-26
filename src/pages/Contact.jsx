import React from 'react';
import { Page } from '../components/ui';
import { CIAC, FACEBOOK } from '../data/content';

const link = 'font-semibold text-navy underline underline-offset-4';

function Contact() {
  return (
    <Page title="Contact" intro="Questions about scholarships, exchanges or joining SIAS? Send us an email.">
      <dl className="grid gap-5 md:grid-cols-2 [&_dd]:mt-2 [&_dt]:text-xl [&_dt]:font-bold [&>div]:rounded-3xl [&>div]:bg-mist [&>div]:p-6">
        <div>
          <dt>Email</dt>
          <dd><a href="mailto:sias@uiu.ac.bd" className={link}>sias@uiu.ac.bd</a></dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd><a href="tel:+880255092265" className={link}>+880 2 5509 2265</a></dd>
        </div>
        <div>
          <dt>Head office</dt>
          <dd>United International University (UIU)<br />United City, Madani Avenue, Badda, Dhaka 1212, Bangladesh</dd>
        </div>
        <div>
          <dt>Online</dt>
          <dd><a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className={link}>SIAS on Facebook</a></dd>
          <dd><a href={`${CIAC}/contact`} target="_blank" rel="noopener noreferrer" className={link}>Contact CIAC</a></dd>
        </div>
      </dl>
    </Page>
  );
}

export default Contact;
