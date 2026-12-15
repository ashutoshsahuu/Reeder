// Shared by the content script, popup, background and Node tests.
function parseTimestamps(raw) {
  const time = String.raw`(?:\d+:[0-5]\d:|\d+:)[0-5]\d`;
  const token = String.raw`(?:\[\s*(${time})\s*\]|(${time}))`;
  const separator = String.raw`(?:\s*[-–—|:]\s*|\s+)`;
  const start = new RegExp('^' + token + '(?:' + separator + '(.*))?$');
  const end = new RegExp('^(.*?)' + separator + token + '$');
  const entries = [];
  let section = '';
  for (const line of raw.split(/\r\n?|\n/).map(s => s.trim()).filter(Boolean)) {
    const a = start.exec(line);
    const b = !a && end.exec(line);
    // Reject malformed three-part times instead of interpreting a pair as a title.
    if ((!a && !b) || /^\d+:\d+:\d+(?=\D|$)/.test(line) &&
        !/^\d+:[0-5]\d:[0-5]\d(?=\D|$)/.test(line) ||
        b && /\d+:\d+:\d+$/.test(line) && !/\d+:[0-5]\d:[0-5]\d$/.test(line)) {
      section = line;
      continue;
    }
    const label = a ? a[1] || a[2] : b[2] || b[3];
    const seconds = label.split(':').reduce((n, part) => n * 60 + Number(part), 0);
    if (!Number.isSafeInteger(seconds)) continue;
    const title = (a ? a[3] || '' : b[1]).trim() || 'Untitled';
    entries.push({ seconds, label, title, section });
  }
  return entries.sort((a, b) => a.seconds - b.seconds);
}

if (typeof module !== 'undefined') module.exports = parseTimestamps;
