/**
 * Decide whether a push to a branch is allowed.
 * @param {{branch: string, direct: boolean}} push branch: non-empty branch name; direct: true if pushed directly (not via merged pull request).
 * @param {string} [protectedBranch='main'] name of the protected branch.
 * @returns {{allowed: boolean, reason: string}} result.
 * @throws {Error} if push is not an object or branch is not a non-empty string.
 */
export function evaluatePush(push, protectedBranch = 'main') {
  if (!push || typeof push !== 'object' || typeof push.branch !== 'string' || push.branch.trim() === '') {
    throw new Error('Branch name is required');
  }
  const branch = push.branch.trim();
  if (branch === protectedBranch && push.direct) {
    return { allowed: false, reason: 'Push refused: direct pushes to ' + protectedBranch + ' are not allowed. Open a pull request.' };
  }
  return { allowed: true, reason: 'Push allowed.' };
}

/**
 * Decide whether a pull request may be merged into main.
 * @param {{approvals: number, changesRequested: boolean, checks: 'passing'|'failing'|'pending', unreviewedChanges: boolean}} pr approvals: integer >= 0 approving reviews; changesRequested: boolean; checks: status of required checks; unreviewedChanges: true if commits were pushed after the last approval.
 * @returns {{allowed: boolean, reasons: string[]}} allowed is true only when reasons is empty.
 * @throws {Error} if pr is not an object, approvals is not a non-negative integer, or checks is not one of the allowed values.
 */
export function evaluateMerge(pr) {
  if (!pr || typeof pr !== 'object') throw new Error('Pull request is required');
  if (!Number.isInteger(pr.approvals) || pr.approvals < 0) throw new Error('Approvals must be a non-negative integer');
  if (!['passing', 'failing', 'pending'].includes(pr.checks)) throw new Error('Checks must be passing, failing or pending');
  const reasons = [];
  if (pr.approvals < 1) reasons.push('Merge blocked: an approving review is required.');
  if (pr.changesRequested) reasons.push('Merge blocked: changes were requested.');
  if (pr.unreviewedChanges) reasons.push('Merge blocked: there are unreviewed changes.');
  if (pr.checks !== 'passing') reasons.push('Merge blocked: required checks are not passing (' + pr.checks + ').');
  return { allowed: reasons.length === 0, reasons };
}

/**
 * Build the preview deployment for an opened pull request.
 * @param {number} number pull request number, positive integer.
 * @returns {{status: string, url: string}} status 'created' and a Vercel preview URL.
 * @throws {Error} if number is not a positive integer.
 */
export function createPreview(number) {
  if (!Number.isInteger(number) || number < 1) throw new Error('Pull request number must be a positive integer');
  return { status: 'created', url: 'https://preview-pr-' + number + '.vercel.app' };
}
