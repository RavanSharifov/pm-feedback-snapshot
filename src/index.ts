export default {
  fetch(request, env, ctx) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>PM Feedback Snapshot</title>
        </head>
        <body style="font-family: Arial, sans-serif; max-width: 700px; margin: 40px auto;">
          <h2>PM Feedback Snapshot</h2>
          <p>
            Paste recent customer feedback below to quickly understand key themes,
            sentiment, and urgent issues.
          </p>

          <textarea
            rows="8"
            style="width: 100%;"
            placeholder="Example: Customers are confused about API rate limits..."
          ></textarea>

          <br /><br />

          <button>Save Feedback</button>
          <button>Analyze Feedback</button>

          <h3>Insights</h3>
          <pre>(AI-generated insights will appear here)</pre>
        </body>
      </html>
    `;

    return new Response(html, {
      headers: { "Content-Type": "text/html" }
    });
  }
}
