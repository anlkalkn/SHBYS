// Minimal ambient declarations for packages that don't ship their own types.
// Typed loosely as `any` so they satisfy Emotion's StylisPlugin[] expectation.
declare module 'stylis' {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  export const prefixer: any;
}
declare module 'stylis-plugin-rtl' {
  const rtlPlugin: any;
  export default rtlPlugin;
}
