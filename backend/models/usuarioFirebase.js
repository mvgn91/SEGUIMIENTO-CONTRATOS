const { db } = require('../config/firebase');
const bcrypt = require('bcryptjs');

class Usuario {
  constructor() {
    this.collection = db.collection('usuarios');
  }

  // Crear un nuevo usuario
  async crearUsuario(usuarioData) {
    try {
      // Verificar si el email ya existe
      const snapshot = await this.collection
        .where('email', '==', usuarioData.email)
        .get();
      
      if (!snapshot.empty) {
        throw new Error('El correo electrónico ya está en uso');
      }

      // Encriptar contraseña
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(usuarioData.password, salt);

      const usuario = {
        ...usuarioData,
        password: hashedPassword,
        activo: true,
        fechaCreacion: new Date().toISOString(),
        fechaActualizacion: new Date().toISOString()
      };

      // Crear el usuario en Firestore
      const docRef = await this.collection.add(usuario);
      return { id: docRef.id, ...usuario };
    } catch (error) {
      console.error('Error al crear usuario:', error);
      throw error;
    }
  }

  // Obtener usuario por email
  async obtenerPorEmail(email) {
    try {
      const snapshot = await this.collection
        .where('email', '==', email)
        .limit(1)
        .get();

      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error('Error al obtener usuario por email:', error);
      throw error;
    }
  }

  // Obtener usuario por ID
  async obtenerPorId(id) {
    try {
      const doc = await this.collection.doc(id).get();
      if (!doc.exists) {
        return null;
      }
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error('Error al obtener usuario por ID:', error);
      throw error;
    }
  }

  // Actualizar usuario
  async actualizarUsuario(id, datosActualizados) {
    try {
      const usuarioRef = this.collection.doc(id);
      
      // Si se está actualizando la contraseña, la encriptamos
      if (datosActualizados.password) {
        const salt = await bcrypt.genSalt(10);
        datosActualizados.password = await bcrypt.hash(datosActualizados.password, salt);
      }

      await usuarioRef.update({
        ...datosActualizados,
        fechaActualizacion: new Date().toISOString()
      });

      const usuarioActualizado = await usuarioRef.get();
      return { id: usuarioActualizado.id, ...usuarioActualizado.data() };
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      throw error;
    }
  }

  // Eliminar usuario (borrado lógico)
  async eliminarUsuario(id) {
    try {
      await this.collection.doc(id).update({
        activo: false,
        fechaActualizacion: new Date().toISOString()
      });
      return true;
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      throw error;
    }
  }

  // Comparar contraseña
  async compararPassword(passwordIngresada, passwordHash) {
    return await bcrypt.compare(passwordIngresada, passwordHash);
  }
}

module.exports = new Usuario();
