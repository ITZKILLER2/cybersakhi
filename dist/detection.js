'use strict';

// Match an instruction and its object together. A credential name or deadline alone is weak evidence.
const messageSignals = [
  {
    title: 'Request for a secret code', level: 'high',
    patterns: [
      /\b(?:share|send|tell|reply with|provide|forward|give|read out|confirm)\b(?:\s+[\w’-]+){0,5}\s+(?:otp|one[- ]time (?:password|code)|verification code|upi pin|pin|cvv|password)\b/i,
      /\b(?:otp|upi pin|cvv|password)\s+(?:share (?:karo|kijiye)|batao|bhejo)\b/i,
      /(?:ओटीपी|ओटीपी को|OTP|यूपीआई पिन)\s+(?:साझा करें|बताएं|बताएँ|भेजें|शेयर करें)/i
    ],
    advice: 'Keep the code private. Sharing it can let someone approve a payment or sign in as you.'
  },
  {
    title: 'Payment approval to receive money', level: 'high',
    patterns: [
      /\b(?:scan\b.{0,24}?\bqr(?: code)?|(?:enter|type)\b.{0,20}?\b(?:upi )?pin|(?:approve|accept)\b.{0,22}?\b(?:collect|payment) request)\b.{0,65}?\b(?:receive|refund|cashback|reward|get paid|claim)\b/i,
      /\b(?:receive|refund|cashback|get paid)\b.{0,65}?\b(?:scan\b.{0,24}?\bqr(?: code)?|enter\b.{0,20}?\b(?:upi )?pin|approve\b.{0,20}?\bcollect request)\b/i
    ],
    advice: 'A UPI PIN authorises money to leave your account. Leave a payment request unapproved when someone promises you a refund.'
  },
  {
    title: 'Remote access requested', level: 'high',
    patterns: [/\b(?:install|download|open|launch)\s+(?:the\s+)?(?:anydesk|teamviewer|rustdesk|quicksupport)\b/i,
      /\b(?:grant|allow|give)\b.{0,24}?\bremote (?:access|control)\b/i],
    advice: 'An unexpected remote-support request can expose your screen or device controls. Verify the request before granting access.'
  },
  {
    title: 'Payment requested up front', level: 'review',
    patterns: [/\b(?:pay|send|transfer|deposit)\b.{0,48}?\b(?:processing|registration|release|activation|training|redelivery|customs) fee\b/i,
      /\b(?:pay|deposit|transfer)\b.{0,45}?\bto (?:unlock|release|claim|withdraw)\b.{0,25}?\b(?:earnings|winnings|prize|commission|reward|funds)\b/i],
    advice: 'Verify who is requesting the fee before paying to unlock a prize, job, parcel or withdrawal.'
  },
  {
    title: 'Account or KYC pressure', level: 'review',
    patterns: [/\b(?:account|kyc|card|sim)\b.{0,35}?\b(?:suspend(?:ed)?|block(?:ed)?|expir(?:ed|es|ing)|deactivat(?:ed|ion))\b/i,
      /\b(?:suspend|block|deactivate)\s+(?:your|the)\s+(?:account|card|sim)\b/i],
    advice: 'Check the account status by opening the app you normally use.'
  },
  {
    title: 'Prize or reward lure', level: 'review',
    patterns: [/\b(?:claim|collect|redeem)\s+(?:your|the|a)\s+(?:(?:free|cash|lottery)\s+)?(?:prize|winnings|reward)\b/i,
      /\b(?:you(?:['’]ve| have)? won|you(?:['’]re| are) (?:a|the) winner of)\b.{0,35}?\b(?:lottery|prize|jackpot|gift card)\b/i],
    advice: 'Check whether you entered the promotion and recognise its organiser before sharing details.'
  },
  {
    title: 'Account verification link', level: 'review',
    patterns: [/\b(?:click|tap|follow|open)\b.{0,35}?\b(?:verify|reactivate|unlock|update)\b.{0,20}?\b(?:account|card|kyc|payment details)\b/i],
    advice: 'Open the service directly to check whether it has requested a change to your account.'
  },
  {
    title: 'Guaranteed earnings claim', level: 'review',
    patterns: [/\b(?:guaranteed|risk[- ]free)\s+(?:(?:daily|weekly|monthly|investment)\s+)?(?:returns?|profits?|income)\b/i,
      /\bdouble your (?:money|investment)\b/i],
    advice: 'Treat promised returns as an unverified claim before transferring money.'
  }
];

function firstRequest(text, patterns) {
  const clauses = text.split(/(?:[.!?;।]+|\b(?:but|however)\b)/i);
  for (const clause of clauses) {
    for (const pattern of patterns) {
      const matcher = new RegExp(pattern.source, 'gi');
      for (const match of clause.matchAll(matcher)) {
        const before = clause.slice(0, match.index);
        if (/\b(?:never|do not|don['’]t|must not|should not|avoid|won['’]t|will never|refuse to)\s+(?:\w+\s+){0,3}$/i.test(before)) continue;
        return match[0];
      }
    }
  }
  return null;
}

function parseAddress(raw) {
  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(raw) && !/^[\w.-]+:\d+(?:[/?#]|$)/.test(raw);
  const invalid = () => new Error('Enter a web address such as example.org or https://example.org/page.');
  if (/\s|\\/.test(raw) || (hasScheme && !/^https?:\/\//i.test(raw))) throw invalid();
  let url;
  try {
    url = new URL(hasScheme ? raw : 'https://' + raw);
  } catch {
    throw invalid();
  }
  const host = url.hostname.replace(/\.$/, '');
  const validDomain = host.includes('.') && host.split('.').every(label => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(label));
  if (!validDomain && !/^\[.+\]$/.test(host)) throw invalid();
  return url;
}

function inspectAddress(raw, findings) {
  const url = parseAddress(raw);
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  function add(title, advice, level = 'review') {
    findings.push({title, evidence: host, advice, level});
  }
  if (url.username || url.password) {
    add('Destination disguised with @', 'The host shown here comes after the @ sign. The earlier text can make the link look like a different site.', 'high');
  }
  if (/^(?:www\.)?(?:bit\.ly|tinyurl\.com|t\.co|shorturl\.at|rb\.gy|cutt\.ly|is\.gd)$/.test(host)) {
    add('Shortened destination', 'The final website is hidden. The checker reads the address locally and leaves the link unopened.');
  }
  if (/^\d+(?:\.\d+){3}$|^\[/.test(host)) {
    add('Numeric address', 'A numeric address gives you little information about the organisation behind the link.');
  }
  if (/(?:^|\.)xn--/.test(host)) {
    add('Internationalised domain', 'This encoded spelling can be legitimate. Compare the host carefully with the address you intended to visit.');
  }
  if (url.protocol === 'http:') {
    add('Unencrypted HTTP link', 'Information entered on an HTTP page can be exposed in transit.');
  }
  if (/\.(?:apk|exe|msi|scr|bat|cmd)$/i.test(url.pathname)) {
    add('Link to an installable file', 'Check the publisher independently before opening an unexpected installer.');
  }
  return host;
}

function assess(value, mode) {
  const text = value.normalize('NFKC').replace(/\s+/g, ' ').trim();
  const findings = [];
  const hosts = new Set();
  if (mode === 'link') {
    hosts.add(inspectAddress(text, findings));
  } else {
    for (const signal of messageSignals) {
      const evidence = firstRequest(text, signal.patterns);
      if (evidence) findings.push({title: signal.title, level: signal.level, advice: signal.advice, evidence});
    }
    const addresses = text.match(/https?:\/\/[^\s<>"']+|\bwww\.[^\s<>"']+|(?<![\w@.-])(?:[a-z\d-]+\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s<>"']*)?/gi) || [];
    for (const address of addresses) {
      try {
        hosts.add(inspectAddress(address.replace(/[.,;:!?)\]}]+$/, ''), findings));
      } catch { /* Ignore fragments that cannot be parsed as web addresses in prose. */ }
    }
  }
  const unique = new Map(findings.map(f => [f.title + '\n' + f.evidence, f]));
  const signals = [...unique.values()].sort((a, b) => Number(b.level === 'high') - Number(a.level === 'high'));
  const level = signals.some(f => f.level === 'high') ? 'high' : signals.length ? 'review' : 'neutral';
  return {level, signals, hosts: [...hosts]};
}
