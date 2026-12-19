/**
 * Reject if a promise has not settled within `ms`. The underlying work is not
 * cancelled. Prisma does not bound a query once sent, so server renders use
 * this to reach their fallback.
 */
function withDeadline(promise, ms) {
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`query timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

module.exports = { withDeadline };
