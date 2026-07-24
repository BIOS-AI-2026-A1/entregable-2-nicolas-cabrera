import mongoose from 'mongoose';

// Conexión a MongoDB con "modo dual":
//   - Si hay MONGO_URI en el entorno, intenta conectar a Mongo.
//   - Si NO hay MONGO_URI (o falla la conexión), el proyecto sigue funcionando
//     en "modo seed" (datos en memoria desde src/data/seedProducts.js).
//
// Para pasar a Mongo real: definí MONGO_URI en server/.env (ver .env.example)
// y reiniciá el servidor. Los controllers detectan la conexión con isDbConnected().

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.log('⚠️  MONGO_URI no definida → arrancando en MODO SEED (datos en memoria).');
    return false;
  }

  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB conectado.');
    return true;
  } catch (error) {
    console.error(`❌ Error conectando a MongoDB: ${error.message}`);
    console.log('⚠️  Continuando en MODO SEED (datos en memoria).');
    return false;
  }
};

// true cuando hay una conexión activa a MongoDB (readyState === 1).
export const isDbConnected = () => mongoose.connection.readyState === 1;
