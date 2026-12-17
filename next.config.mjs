export default {
  turbopack: { root: process.cwd() },
  ...(process.env.BASE_PATH
    ? { output: "export", basePath: process.env.BASE_PATH }
    : {}),
};
