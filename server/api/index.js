const app = require("../src/app");
const { connectDatabase } = require("../src/config/db");
const { seedDemoBooks } = require("../src/utils/seedBooks");

let initPromise = null;

function ensureInitialized() {
  if (!initPromise) {
    initPromise = connectDatabase()
      .then(() => seedDemoBooks())
      .catch((error) => {
        initPromise = null;
        throw error;
      });
  }
  return initPromise;
}

module.exports = async (req, res) => {
  await ensureInitialized();
  return app(req, res);
};
