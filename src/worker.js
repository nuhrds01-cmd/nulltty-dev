/**
 * Minimal Worker entrypoint backing Workers Static Assets for nulltty.dev.
 * Static assets are served directly at the edge; unmatched paths fall through here.
 */
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
