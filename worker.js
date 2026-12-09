export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/incidentes") {
      try {
        const res = await fetch("http://50.17.224.223/api_incidentes.php");
        const data = await res.text();
        return new Response(data, {
          status: res.status,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store"
          }
        });
      } catch (err) {
        return new Response(JSON.stringify({ ok: false, incidentes: [] }), {
          status: 502,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
