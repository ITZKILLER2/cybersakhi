const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../dist/detection.js'), 'utf8');
const assess = vm.runInNewContext(source + '\nassess', { URL });

const cases = [
  ['Never share your OTP with anyone.', 'neutral'],
  ['Your OTP is 123456. Do not share this code.', 'neutral'],
  ['Please do not send me your password.', 'neutral'],
  ['Urgent: the team meeting moved to noon.', 'neutral'],
  ['Scan the QR code to view the café menu.', 'neutral'],
  ['Never share your OTP. But send your CVV now.', 'high'],
  ['Tell me your one-time code.', 'high'],
  ['OTP bhejo', 'high'],
  ['कृपया ओटीपी भेजें', 'high'],
  ['Scan this QR code to receive your refund.', 'high'],
  ['To receive the refund, approve the collect request.', 'high'],
  ['Install AnyDesk so I can arrange the refund.', 'high'],
  ['Pay a redelivery fee at bit.ly/demo-parcel.', 'review'],
  ['Your KYC expires today. Click here to verify your account.', 'review'],
  ['Claim your lottery winnings today.', 'review'],
  ['You have won a cash prize!', 'review'],
  ['Earn guaranteed daily returns.', 'review']
];
for (const [message, expected] of cases) {
  test(message, () => assert.equal(assess(message, 'message').level, expected));
}

test('plain domain, port, IPv6 and disguised host', () => {
  assert.equal(assess('example.org', 'link').level, 'neutral');
  assert.equal(assess('example.org:8443/faq', 'link').hosts[0], 'example.org');
  assert.equal(assess('http://[2001:db8::1]/', 'link').level, 'review');
  const result = assess('https://support.example:demo@refund.example/verify', 'link');
  assert.equal(result.level, 'high');
  assert.equal(result.hosts[0], 'refund.example');
  assert.equal(result.signals[0].evidence, 'refund.example');
});

test('malformed and non-web addresses', () => {
  for (const address of ['hello', 'example..org', 'javascript:alert(1)', 'mailto:name@example.org', 'https://', 'example.org hello']) {
    assert.throws(() => assess(address, 'link'), /Enter a web address/);
  }
});

test('repeated shortened links in screenshot text produce one finding', () => {
  const result = assess('Visit bit.ly/sample. Again: https://bit.ly/sample.', 'image');
  assert.equal(result.signals.length, 1);
  assert.equal(result.signals[0].title, 'Shortened destination');
});
