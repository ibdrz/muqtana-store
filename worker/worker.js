const ORIGIN = "https://ibdrz.github.io";

function cors(origin) {
  if (origin !== ORIGIN) return {};
  return {
    "Access-Control-Allow-Origin": ORIGIN,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

async function m5aznLogin(env) {
  if (!env.M5AZN_EMAIL || !env.M5AZN_PASSWORD) {
    throw new Error("M5AZN credentials are not configured");
  }
  const response = await fetch("https://m5azn.com/api/v1/auth/login", {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "X-Api": "1.0",
      "X-Device": "Android",
      "X-Lang": "en",
      "X-Website": "M5AZN"
    },
    body: JSON.stringify({ email: env.M5AZN_EMAIL, password: env.M5AZN_PASSWORD })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("M5AZN login failed (" + response.status + ")");
  const token = payload.accessToken || payload.data?.accessToken;
  if (!token) throw new Error("M5AZN login response did not include an access token");
  return token;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    // Direct browser address-bar requests have no Origin header. Allow those
    // for the read-only catalog endpoints, while rejecting other web origins.
    if (origin && origin !== ORIGIN) return json({ error: "Origin not allowed" }, 403);
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405, headers);

    const url = new URL(request.url);
    const routes = {
      "/api/categories": "https://m5azn.com/api/v1/catalog/categories",
      "/api/products": "https://m5azn.com/api/v1/products"
    };
    const upstream = routes[url.pathname];
    if (!upstream) return json({ error: "Not found" }, 404, headers);

    try {
      const token = await m5aznLogin(env);
      const target = new URL(upstream);
      if (url.pathname === "/api/products") {
        for (const key of ["brand_id", "category_id", "product_type"]) {
          const value = url.searchParams.get(key);
          if (value) target.searchParams.set(key, value);
        }
      }
      const response = await fetch(target, {
        headers: {
          "Accept": "application/json",
          "Authorization": "Bearer " + token,
          "X-Api": "1.0",
          "X-Device": "Android",
          "X-Lang": "en",
          "X-Website": "M5AZN"
        }
      });
      const body = await response.text();
      return new Response(body, {
        status: response.status,
        headers: { ...headers, "Content-Type": response.headers.get("Content-Type") || "application/json" }
      });
    } catch (error) {
      return json({ error: "M5AZN connection error", detail: error.message }, 502, headers);
    }
  }
};
