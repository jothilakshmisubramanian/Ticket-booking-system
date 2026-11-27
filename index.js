require('dotenv').config();

const serverConfig = require('./src/config/server.config');
const createApp = require('./src/config/app.config');

const app = createApp();

app.listen(serverConfig.port, () => {
  console.log(`Train Ticket Booking API listening on port ${serverConfig.port}`);
});
