import { useState, useEffect, useCallback } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';

export function useCollection(collectionName, conditions = [], orderByField = 'fechaCreacion', orderDirection = 'desc') {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getCollection = useCallback(() => {
    setLoading(true);
    setError(null);

    try {
      let q = collection(db, collectionName);
      
      // Aplicar condiciones de filtrado
      if (conditions.length > 0) {
        q = query(q, ...conditions);
      }
      
      // Aplicar ordenamiento
      if (orderByField) {
        q = query(q, orderBy(orderByField, orderDirection));
      }

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const docs = [];
          snapshot.forEach((doc) => {
            docs.push({ id: doc.id, ...doc.data() });
          });
          setDocuments(docs);
          setLoading(false);
        },
        (error) => {
          console.error('Error obteniendo documentos:', error);
          setError(error);
          setLoading(false);
        }
      );

      return unsubscribe;
    } catch (error) {
      console.error('Error en useCollection:', error);
      setError(error);
      setLoading(false);
      return () => {}; // Retornar función vacía para mantener la consistencia
    }
  }, [collectionName, conditions, orderByField, orderDirection]);

  useEffect(() => {
    const unsubscribe = getCollection();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [getCollection]);

  return { documents, loading, error };
}

// Hook para manejar documentos individuales
export function useDocument(collectionName, docId) {
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!docId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const docRef = doc(db, collectionName, docId);
    
    const unsubscribe = onSnapshot(
      docRef,
      (doc) => {
        if (doc.exists()) {
          setDocument({ id: doc.id, ...doc.data() });
        } else {
          setDocument(null);
        }
        setLoading(false);
      },
      (error) => {
        console.error('Error obteniendo documento:', error);
        setError(error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionName, docId]);

  return { document, loading, error };
}

// Hook para realizar consultas a Firestore
export function useQuery(collectionName, queryFn) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!queryFn) {
      setLoading(false);
      return;
    }

    setLoading(true);
    
    try {
      const q = query(collection(db, collectionName), ...queryFn);
      
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const result = [];
          snapshot.forEach((doc) => {
            result.push({ id: doc.id, ...doc.data() });
          });
          setData(result);
          setLoading(false);
        },
        (error) => {
          console.error('Error en la consulta:', error);
          setError(error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (error) {
      console.error('Error en useQuery:', error);
      setError(error);
      setLoading(false);
    }
  }, [collectionName, queryFn]);

  return { data, loading, error };
}
