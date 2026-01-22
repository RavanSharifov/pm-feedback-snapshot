export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // SAVE FEEDBACK
    if (request.method === "POST" && url.pathname === "/save") {
      const formData = await request.formData();
      const content = formData.get("content");

      if (!content) {
        return new Response("Feedback cannot be empty", { status: 400 });
      }

      await env.DB.prepare(
        "INSERT INTO feedback (content, source) VALUES (?, ?)"
      ).bind(content, "manual").run();

      return Response.redirect("/", 302);
    }

    // SUMMARIZE FEEDBACK
    if (request.method === "POST" && url.pathname === "/summarize") {
      const { results } = await env.DB
        .prepare("SELECT content FROM feedback")
        .all();

      const combinedFeedback = results
        .map(r => `- ${r.content}`)
        .join("\n");

      const aiResponse = await env.AI.run(
        "@cf/meta/llama-3-8b-instruct",
        {
          messages: [
            {
              role: "system",
              content: "You are a product manager summarizing user feedback."
            },
            {
              role: "user",
              content: `Summarize the key themes and pain points from this feedback:\n${combinedFeedback}`
            }
          ]
        }
      );

      return new Response(`
        <html>
          <body style="font-family:sans-serif; padding:40px;">
            <h1>AI Feedback Summary</h1>
            <pre>${aiResponse.response}</pre>
            <br/>
            <a href="/">← Back</a>
          </body>
        </html>
      `, { headers: { "Content-Type": "text/html" }});
    }

    // HOME PAGE
    return new Response(`
      <html>
        <body style="font-family:sans-serif; padding:40px;">
          <h1>PM Feedback Snapshot</h1>

          <form method="POST" action="/save">
            <textarea name="content" rows="6" cols="60"
              placeholder="Paste feedback here..."></textarea><br/><br/>
            <button type="submit">Save Feedback</button>
          </form>

          <br/><hr/><br/>

          <form method="POST" action="/summarize">
            <button type="submit">Summarize Feedback (AI)</button>
          </form>
        </body>
      </html>
    `, { headers: { "Content-Type": "text/html" }});
  }
};