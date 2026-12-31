// Express 4 does not catch errors from async handlers; without this one failure stops the server.
export const safe = handler => (req, res, next) => handler(req, res, next).catch(next);
