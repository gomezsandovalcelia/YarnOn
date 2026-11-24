import { MongoClient } from 'mongodb'

// Solo se ejecuta en Node. Nunca importar la conexión desde el frontend.
let client
try {
  const uri = process.env.MONGODB_URI
  const database = process.env.MONGODB_DB
  if (!uri || !database) throw new Error('CONFIG_MISSING')
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000, connectTimeoutMS: 10000 })
  await client.connect()
  await client.db(database).command({ ping: 1 })
  await client.db(database).collection('users').findOne({}, { projection: { _id: 1 } })
  console.log('Conexión con Atlas y lectura de users correctas. No se han modificado datos.')
} catch (error) {
  // No imprimir errores completos: podrían contener la URI o credenciales.
  if (error.message === 'CONFIG_MISSING') console.error('Falta MONGODB_URI o MONGODB_DB en .env.')
  else if (error.code === 18 || (error.code === 8000 && /bad auth|authentication failed/i.test(error.message))) console.error('Atlas ha rechazado las credenciales. Revisa el usuario y la contraseña de la base de datos.')
  else if (error.code === 13) console.error('El usuario no tiene permiso para leer users en la base configurada.')
  else console.error('No se pudo conectar. Revisa la dirección, el formato de la contraseña, el acceso de red y el estado del clúster.')
  process.exitCode = 1
} finally {
  await client?.close()
}
