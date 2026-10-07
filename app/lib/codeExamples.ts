// Code examples shared by the landing hero and the developer guide (locale-independent)

export const CURL = `curl -X POST https://hooks.hooktap.me/webhook/YOUR_ID \\
  -H "Content-Type: application/json" \\
  -d '{
    "type":  "build",
    "title": "CI succeeded",
    "body":  "Staging deploy is live"
  }'`;

export const JS = `await fetch("https://hooks.hooktap.me/webhook/YOUR_ID", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    type:  "build",
    title: "CI succeeded",
    body:  "Staging deploy is live",
  }),
});`;

export const PYTHON = `import httpx  # or: import requests

httpx.post(
    "https://hooks.hooktap.me/webhook/YOUR_ID",
    json={
        "type":  "push",
        "title": "CI succeeded",
        "body":  "Staging deploy is live",
    },
)`;

export const GITHUB = `# .github/workflows/notify.yml
- name: Notify via HookTap
  run: |
    curl -X POST https://hooks.hooktap.me/webhook/\${{ secrets.HOOKTAP_ID }} \\
      -H "Content-Type: application/json" \\
      -d '{
        "type":  "push",
        "title": "Deploy complete",
        "body":  "Branch: \${{ github.ref_name }}"
      }'`;
