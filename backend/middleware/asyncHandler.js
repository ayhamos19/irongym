// Wraps an async Express route handler so any rejected promise (DB error, etc.)
// is passed to next(err) instead of becoming an unhandled rejection that crashes
// the whole Node process. Without this, one failed query can take the entire
// site down for every user, not just the request that triggered it.
export const ah = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
