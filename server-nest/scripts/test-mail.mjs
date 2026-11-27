// Checks the mail settings the way the API uses them (src/mail/mail.service.ts), without starting the API.
// Run it from server-nest:
//   node scripts/test-mail.mjs you@example.com            (reads .env)
//   node scripts/test-mail.mjs you@example.com .env.vercel (reads another file, for example the production values)
// It NEVER prints a secret: only what is wrong with it and the exact answer of the mail server.
import { createTransport } from 'nodemailer';

const to = process.argv[2];
const envFile = process.argv[3] ?? '.env';

try {
  process.loadEnvFile(envFile);
} catch (error) {
  console.log(`Could not read ${envFile}: ${error.message}`);
  process.exit(1);
}

const { SMTP_USER, SMTP_PASS, SENDER_EMAIL } = process.env;
const odd = (value) => /^["'\s]|["'\s]$/.test(value ?? '');

console.log('--- The settings (no secret is shown) ---');
console.log(
  `SMTP_USER   : ${SMTP_USER ? `${SMTP_USER.length} characters` : 'MISSING'}`,
);
if (SMTP_USER) {
  console.log(
    `  ends with @smtp-brevo.com : ${SMTP_USER.endsWith('@smtp-brevo.com') ? 'yes' : 'NO (the Login of Brevo looks like xxxx@smtp-brevo.com)'}`,
  );
  console.log(
    `  quote or space at an end  : ${odd(SMTP_USER) ? 'YES: remove it' : 'no'}`,
  );
}
console.log(
  `SMTP_PASS   : ${SMTP_PASS ? `${SMTP_PASS.length} characters` : 'MISSING'}`,
);
if (SMTP_PASS) {
  const kind = SMTP_PASS.startsWith('xsmtpsib-')
    ? 'an SMTP key (right kind)'
    : SMTP_PASS.startsWith('xkeysib-')
      ? 'an API key: it does NOT work for SMTP, make an SMTP key'
      : 'an unknown format (not an SMTP key of Brevo?)';
  console.log(`  it is                     : ${kind}`);
  console.log(
    `  quote or space at an end  : ${odd(SMTP_PASS) ? 'YES: remove it' : 'no'}`,
  );
}
console.log(
  `SENDER_EMAIL: ${SENDER_EMAIL ? `domain ${SENDER_EMAIL.split('@')[1] ?? '(no @ found)'}` : 'MISSING'}`,
);

const transporter = createTransport({
  host: 'smtp-relay.brevo.com',
  port: 587,
  secure: false,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
  connectionTimeout: 15_000,
});

console.log('\n--- 1) Can we sign in? ---');
try {
  await transporter.verify();
  console.log('OK: Brevo accepted the login.');
} catch (error) {
  console.log(
    'FAILED:',
    error.code ?? '',
    error.responseCode ?? '',
    error.response ?? error.message,
  );
  process.exit(1);
}

if (!to) {
  console.log(
    '\nGive an email as the first argument to send a real test message.',
  );
  process.exit(0);
}

console.log(`\n--- 2) Send a test message to ${to} ---`);
try {
  const info = await transporter.sendMail({
    from: SENDER_EMAIL,
    to,
    subject: 'Cartly mail test',
    html: '<p>If you read this, the mail settings work.</p>',
  });
  console.log('Accepted by Brevo:', info.accepted);
  console.log('Rejected          :', info.rejected);
  console.log('Answer            :', info.response);
} catch (error) {
  console.log(
    'FAILED:',
    error.code ?? '',
    error.responseCode ?? '',
    error.response ?? error.message,
  );
}
