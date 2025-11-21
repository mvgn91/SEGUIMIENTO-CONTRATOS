const { db } = require('../config/firebase');

class Licitacion {
  constructor() {
    this.collection = db.collection('licitaciones');
  }

  // Crear una nueva licitación
  async crearLicitacion(licitacionData) {
    try {
      const licitacion = {
        ...licitacionData,
        estado: 'activa',
        fechaCreacion: new Date().toISOString(),
        fechaActualizacion: new Date().toISOString()
      };

      const docRef = await this.collection.add(licitacion);
      return { id: docRef.id, ...licitacion };
    } catch (error) {
      console.error('Error al crear licitación:', error);
      throw error;
    }
  }

  // Obtener todas las licitaciones con paginación
  async obtenerLicitaciones({ limite = 10, desde = 0, estado = null }) {
    try {
      let query = this.collection.orderBy('fechaCreacion', 'desc');
      
      if (estado) {
        query = query.where('estado', '==', estado);
      }

      const snapshot = await query.limit(limite).offset(desde).get();
      
      const licitaciones = [];
      snapshot.forEach(doc => {
        licitaciones.push({ id: doc.id, ...doc.data() });
      });

      return licitaciones;
    } catch (error) {
      console.error('Error al obtener licitaciones:', error);
      throw error;
    }
  }

  // Obtener una licitación por ID
  async obtenerPorId(id) {
    try {
      const doc = await this.collection.doc(id).get();
      if (!doc.exists) {
        return null;
      }
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error('Error al obtener licitación por ID:', error);
      throw error;
    }
  }

  // Actualizar una licitación
  async actualizarLicitacion(id, datosActualizados) {
    try {
      const licitacionRef = this.collection.doc(id);
      
      await licitacionRef.update({
        ...datosActualizados,
        fechaActualizacion: new Date().toISOString()
      });

      const licitacionActualizada = await licitacionRef.get();
      return { id: licitacionActualizada.id, ...licitacionActualizada.data() };
    } catch (error) {
      console.error('Error al actualizar licitación:', error);
      throw error;
    }
  }

  // Eliminar una licitación (borrado lógico)
  async eliminarLicitacion(id) {
    try {
      await this.collection.doc(id).update({
        estado: 'eliminada',
        fechaActualizacion: new Date().toISOString()
      });
      return true;
    } catch (error) {
      console.error('Error al eliminar licitación:', error);
      throw error;
    }
  }

  // Cambiar el estado de una licitación
  async cambiarEstado(id, nuevoEstado) {
    const estadosPermitidos = ['activa', 'en_proceso', 'finalizada', 'cancelada'];
    
    if (!estadosPermitidos.includes(nuevoEstado)) {
      throw new Error('Estado no válido');
    }

    try {
      const licitacionRef = this.collection.doc(id);
      
      await licitacionRef.update({
        estado: nuevoEstado,
        fechaActualizacion: new Date().toISOString()
      });

      const licitacionActualizada = await licitacionRef.get();
      return { id: licitacionActualizada.id, ...licitacionActualizada.data() };
    } catch (error) {
      console.error('Error al cambiar estado de la licitación:', error);
      throw error;
    }
  }
}

module.exports = new Licitacion();
