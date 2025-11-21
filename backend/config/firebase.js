const admin = require('firebase-admin');
const serviceAccount = require('../../firebase-service-account.json');

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

// Configuración de Firestore
const settings = { timestampsInSnapshots: true };
db.settings(settings);

module.exports = { admin, db, auth };
