export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/incidentes") {
      try {
        const res = await fetch("http://ec2-50-17-224-223.compute-1.amazonaws.com/api_incidentes.php", {
          headers: { "Accept": "application/json" }
        });
        const data = await res.text();
        return new Response(data, {
          status: res.status,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store"
          }
        });
      } catch (err) {
        return new Response(
          JSON.stringify({ ok: false, error: String(err), incidentes: [] }),
          {
            status: 502,
            headers: { "Content-Type": "application/json; charset=utf-8" }
          }
        );
      }
    }

    if (url.pathname === "/api/estado_infra") {
      try {
        const res = await fetch("http://ec2-50-17-224-223.compute-1.amazonaws.com/estado_infra.php", {
          headers: { "Accept": "application/json" }
        });
        const data = await res.text();
        return new Response(data, {
          status: res.status,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store"
          }
        });
      } catch (err) {
        return new Response(
          JSON.stringify({ ok: false, error: String(err), web_12: null, bd_12: null, incidentes: [] }),
          {
            status: 502,
            headers: { "Content-Type": "application/json; charset=utf-8" }
          }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
