import { buildHeaders, buildVercelConfig, checkHeaders, redirectTarget, attemptDeploy, checkSignIn, diffDomains } from "./s6_deploy.js";

function el(tag, text, attrs) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
  return e;
}

function field(parent, id, label, value) {
  const w = el("div");
  w.appendChild(el("label", label, { for: id }));
  const i = el("input", undefined, { id: id, type: "text" });
  i.value = value || "";
  w.appendChild(i);
  parent.appendChild(w);
  return i;
}

export function mount(root) {
  root.appendChild(el("h1", "Secure deployment to Vercel"));

  const s1 = el("section");
  s1.appendChild(el("h2", "Static site and production address"));
  s1.appendChild(el("p", "The site is fully static: pre-built files only, with no server-side code or database needed to render pages."));
  const branch = field(s1, "s6-branch", "Merged branch", "main");
  const token = field(s1, "s6-token", "Pipeline secret token", "");
  const deployBtn = el("button", "Run deploy pipeline", { type: "button" });
  s1.appendChild(deployBtn);
  const deployMsg = el("p", "", { role: "status", id: "s6-deploy-msg" });
  s1.appendChild(deployMsg);
  const deployErr = el("p", "", { role: "alert", id: "s6-deploy-err" });
  s1.appendChild(deployErr);
  deployBtn.addEventListener("click", function () {
    const r = attemptDeploy(token.value, branch.value.trim());
    deployMsg.textContent = "";
    deployErr.textContent = "";
    if (r.ok) deployMsg.textContent = r.message + " Production site: " + r.url + " (home page at the root URL).";
    else deployErr.textContent = r.message;
  });
  root.appendChild(s1);

  const s2 = el("section");
  s2.appendChild(el("h2", "Security headers"));
  const hdrs = buildHeaders();
  const pre = el("pre", buildVercelConfig(), { "aria-label": "vercel.json" });
  s2.appendChild(pre);
  const chk = el("button", "Check response headers", { type: "button" });
  s2.appendChild(chk);
  const hMsg = el("p", "", { role: "status", id: "s6-hdr-msg" });
  s2.appendChild(hMsg);
  chk.addEventListener("click", function () {
    const r = checkHeaders(hdrs);
    hMsg.textContent = r.ok ? "Headers OK: strict Content-Security-Policy and Strict-Transport-Security present." : "Problems: " + r.problems.join("; ");
  });
  const url = field(s2, "s6-url", "Request URL", "http://flower-site.vercel.app/");
  const rb = el("button", "Check redirect", { type: "button" });
  s2.appendChild(rb);
  const rMsg = el("p", "", { role: "status", id: "s6-redir-msg" });
  s2.appendChild(rMsg);
  const rErr = el("p", "", { role: "alert", id: "s6-redir-err" });
  s2.appendChild(rErr);
  rb.addEventListener("click", function () {
    rMsg.textContent = "";
    rErr.textContent = "";
    try {
      const t = redirectTarget(url.value.trim());
      rMsg.textContent = t ? "Redirected to " + t : "Already HTTPS, no redirect.";
    } catch (e) {
      rErr.textContent = e.message;
    }
  });
  root.appendChild(s2);

  const s3 = el("section");
  s3.appendChild(el("h2", "Host account access"));
  const mfaWrap = el("div");
  mfaWrap.appendChild(el("label", "Signed in with MFA", { for: "s6-mfa" }));
  const mfa = el("input", undefined, { id: "s6-mfa", type: "checkbox" });
  mfaWrap.appendChild(mfa);
  s3.appendChild(mfaWrap);
  const sb = el("button", "Sign in", { type: "button" });
  s3.appendChild(sb);
  const sMsg = el("p", "", { role: "status", id: "s6-sign-msg" });
  s3.appendChild(sMsg);
  const sErr = el("p", "", { role: "alert", id: "s6-sign-err" });
  s3.appendChild(sErr);
  sb.addEventListener("click", function () {
    const r = checkSignIn(mfa.checked);
    sMsg.textContent = r.ok ? r.message : "";
    sErr.textContent = r.ok ? "" : r.message;
  });

  const base = field(s3, "s6-baseline", "Approved domains (comma separated)", "flower-site.vercel.app");
  const cur = field(s3, "s6-current", "Current domains (comma separated)", "flower-site.vercel.app");
  const mb = el("button", "Check domains", { type: "button" });
  s3.appendChild(mb);
  const dMsg = el("p", "", { role: "status", id: "s6-dom-msg" });
  s3.appendChild(dMsg);
  const dErr = el("p", "", { role: "alert", id: "s6-dom-err" });
  s3.appendChild(dErr);
  function list(v) { return v.split(",").map(function (x) { return x.trim(); }).filter(function (x) { return x; }); }
  mb.addEventListener("click", function () {
    const d = diffDomains(list(base.value), list(cur.value));
    dMsg.textContent = "";
    dErr.textContent = "";
    if (d.changed) dErr.textContent = "Alert: unexpected change. Added: " + (d.added.join(", ") || "none") + ". Removed: " + (d.removed.join(", ") || "none") + ".";
    else dMsg.textContent = "No changes to DNS records or domains.";
  });
  root.appendChild(s3);
}
