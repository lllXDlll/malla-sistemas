// Worker del front: solo reenvía. /api/* va al back por Service Binding; el resto, a los assets.
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) {
      return env.API.fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};
