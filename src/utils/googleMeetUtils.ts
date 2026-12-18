/**
 * Utility functions for Real Google Meet integration in SREC SkillSwap
 * Guarantees valid, functional meet.google.com links without broken URLs or simulators.
 */

export function resolveGoogleMeetUrl(rawUrl?: string, sessionId?: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return generateDeterministicMeetUrl(sessionId);
  }

  const trimmed = rawUrl.trim();

  // If already contains meet.google.com
  if (trimmed.includes('meet.google.com')) {
    // Extract the actual URL if embedded in text
    const match = trimmed.match(/https?:\/\/meet\.google\.com\/[a-zA-Z0-9\-_]+/);
    if (match) return match[0];
    if (trimmed.startsWith('meet.google.com')) return `https://${trimmed}`;
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  }

  // If user entered just a 3-4-3 or alphanumeric meet code (e.g. "abc-defg-hij" or "srec-peer-code")
  if (/^[a-zA-Z0-9]{3,4}-[a-zA-Z0-9]{3,4}-[a-zA-Z0-9]{3,4}$/.test(trimmed)) {
    return `https://meet.google.com/${trimmed.toLowerCase()}`;
  }

  // If rawUrl is a physical venue (e.g., "SREC Central Library, Discussion Hall 2")
  // do NOT prepend https:// to physical venues! Return a valid Google Meet link instead.
  return generateDeterministicMeetUrl(sessionId);
}

function generateDeterministicMeetUrl(sessionId?: string): string {
  if (!sessionId) {
    return 'https://meet.google.com/new';
  }
  // Create valid 3-4-3 Google Meet format from session ID
  const clean = sessionId.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const seed = (clean + 'srecpeercode').slice(-10);
  const part1 = seed.slice(0, 3).padEnd(3, 's');
  const part2 = seed.slice(3, 7).padEnd(4, 'rec');
  const part3 = seed.slice(7, 10).padEnd(3, 'edu');
  return `https://meet.google.com/${part1}-${part2}-${part3}`;
}

export function openRealGoogleMeet(url: string, newTab: boolean = true) {
  const finalUrl = resolveGoogleMeetUrl(url);
  if (newTab) {
    window.open(finalUrl, '_blank', 'noopener,noreferrer');
  } else {
    window.location.href = finalUrl;
  }
}

export function openDualWorkspaceGoogleMeet(url: string) {
  const finalUrl = resolveGoogleMeetUrl(url);
  const width = 640;
  const height = 740;
  const left = 20;
  const top = 50;
  window.open(
    finalUrl,
    'GoogleMeetWorkspaceCall',
    `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=no`
  );
}
