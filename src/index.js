const express = require('express');
const cors = require('cors');
const router = require('./routes');
const app = express();
app.disable('x-powered-by');
app.use(express.json({limit: '16kb'}));
if (process.env.CORS_ORIGIN) app.use(cors({origin: process.env.CORS_ORIGIN}));
app.use('/', router);
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.type === 'entity.too.large' ? 413 : err.type === 'entity.parse.failed' ? 400 : 500;
  res.status(status).json({error: status === 500 ? 'Internal error' : 'Invalid request body'});
});
module.exports = app;
if (require.main === module) {
  app.listen(process.env.PORT || 3000, () => console.log('URL shortener listening'));
}
