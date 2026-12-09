export const PROTECTED_BRANCHES = ['main'];
export const REQUIRED_REVIEWS = 1;
export const CHANGE_KINDS = ['content', 'image-metadata', 'other'];

const ROLE_PERMS = {
  read: ['read'],
  write: ['read', 'push-feature-branch', 'open-pull-request', 'merge-reviewed-pull-request'],
  maintain: ['read', 'push-feature-branch', 'open-pull-request', 'merge-reviewed-pull-request', 'manage-issues'],
  admin: ['read', 'push-feature-branch', 'open-pull-request', 'merge-reviewed-pull-request', 'manage-issues', 'manage-branch-protection']
};

export const ROLE_NAMES = Object.keys(ROLE_PERMS);

/**
 * Permissions granted to a role (least privilege).
 * @param {string} role one of 'read','write','maintain','admin'
 * @returns {string[]} copy of the permission names
 * @throws {TypeError} if role is not a known role name
 */
export function rolePermissions(role) {
  if (typeof role !== 'string' || !Object.prototype.hasOwnProperty.call(ROLE_PERMS, role)) {
    throw new TypeError('Unknown role');
  }
  return ROLE_PERMS[role].slice();
}

/**
 * Whether a role has write access.
 * @param {string} role known role name
 * @returns {boolean} true if the role can push to feature branches
 * @throws {TypeError} if role is unknown
 */
export function hasWriteRole(role) {
  return rolePermissions(role).includes('push-feature-branch');
}

function checkUser(user) {
  if (!user || typeof user !== 'object' || typeof user.name !== 'string' || user.name.trim() === '') {
    throw new TypeError('User needs a name');
  }
  if (typeof user.mfa !== 'boolean') throw new TypeError('User mfa must be a boolean');
  rolePermissions(user.role);
}

/**
 * Decide whether a user may push to a branch.
 * @param {{name:string, role:string, mfa:boolean}} user account; name non-empty, role known, mfa boolean
 * @param {string} branch non-empty branch name
 * @returns {{allowed:boolean, reason:string}} decision and explanation
 * @throws {TypeError} if user or branch is invalid
 */
export function attemptPush(user, branch) {
  checkUser(user);
  if (typeof branch !== 'string' || branch.trim() === '') throw new TypeError('Branch name required');
  const b = branch.trim();
  if (PROTECTED_BRANCHES.includes(b)) {
    return { allowed: false, reason: 'Refused: direct pushes to ' + b + ' are not allowed. Open a pull request.' };
  }
  if (!hasWriteRole(user.role)) return { allowed: false, reason: 'Refused: role ' + user.role + ' has no write access.' };
  if (!user.mfa) return { allowed: false, reason: 'Refused: multi-factor authentication is required.' };
  return { allowed: true, reason: 'Allowed: push to ' + b + '.' };
}

/**
 * Split a comma separated approver list into unique names.
 * @param {string} text comma separated names (may be empty)
 * @returns {string[]} trimmed, non-empty, case-insensitively unique names
 * @throws {TypeError} if text is not a string
 */
export function parseApprovers(text) {
  if (typeof text !== 'string') throw new TypeError('Approvers must be text');
  const seen = new Set();
  const out = [];
  for (const part of text.split(',')) {
    const n = part.trim();
    if (n && !seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); out.push(n); }
  }
  return out;
}

/**
 * Decide whether a user may merge a pull request into main.
 * @param {{name:string, role:string, mfa:boolean}} user merging account
 * @param {{author:string, kind:string, approvals:string[]}} pr kind is 'content','image-metadata' or 'other'; approvals are reviewer names
 * @returns {{allowed:boolean, reason:string, validApprovals:number}} decision; the author's own approval does not count
 * @throws {TypeError} if user or pr is invalid
 */
export function attemptMerge(user, pr) {
  checkUser(user);
  if (!pr || typeof pr !== 'object' || typeof pr.author !== 'string' || !CHANGE_KINDS.includes(pr.kind) || !Array.isArray(pr.approvals)) {
    throw new TypeError('Invalid pull request');
  }
  const author = pr.author.trim().toLowerCase();
  const valid = parseApprovers(pr.approvals.filter((a) => typeof a === 'string').join(',')).filter((a) => a.toLowerCase() !== author).length;
  if (!hasWriteRole(user.role)) return { allowed: false, reason: 'Refused: role ' + user.role + ' has no write access.', validApprovals: valid };
  if (!user.mfa) return { allowed: false, reason: 'Refused: multi-factor authentication is required.', validApprovals: valid };
  if (valid < REQUIRED_REVIEWS) {
    return { allowed: false, reason: 'Refused: at least ' + REQUIRED_REVIEWS + ' review from someone other than the author is required.', validApprovals: valid };
  }
  return { allowed: true, reason: 'Allowed: merged with ' + valid + ' review(s).', validApprovals: valid };
}
